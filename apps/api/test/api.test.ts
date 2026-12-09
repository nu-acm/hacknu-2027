import { env, exports } from "cloudflare:workers";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import app from "../src/index";

const GAS_URL = "https://gas.example.test/exec";

type SentMail = { secret: string; to: string; subject: string; html: string };
const sentMail: SentMail[] = [];
const realFetch = globalThis.fetch;

// The Worker shares this isolate's globals, so stubbing fetch intercepts the Apps Script call.
vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
  const request = new Request(input, init);
  if (request.url !== GAS_URL) return realFetch(input, init);
  sentMail.push(await request.json<SentMail>());
  return Response.json({ ok: true, remainingQuota: 99 });
});

const BASE = "http://localhost:5173";
const ORIGIN = { origin: BASE };

function api(path: string, init?: RequestInit) {
  return exports.default.fetch(new Request(`${BASE}${path}`, init));
}

function postJson(path: string, body: unknown, headers: Record<string, string> = {}) {
  return api(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...ORIGIN, ...headers },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  sentMail.length = 0;
});

describe("GET /api/health", () => {
  it("returns ok", async () => {
    const res = await api("/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });
});

describe("GET /api/me", () => {
  it("returns 401 without a session", async () => {
    const res = await api("/api/me");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
  });
});

describe("email OTP sign-in", () => {
  it("sends a code, verifies it, and /api/me returns the new user", async () => {
    const email = "participant@example.com";
    const ip = { "cf-connecting-ip": "203.0.113.10" };

    const sent = await postJson(
      "/api/auth/email-otp/send-verification-otp",
      { email, type: "sign-in" },
      ip,
    );
    expect(sent.status).toBe(200);

    expect(sentMail).toHaveLength(1);
    const message = sentMail[0]!;
    expect(message.secret).toBe("test");
    expect(message.to).toBe(email);
    expect(message.subject).toBe("Your HackNU 2027 sign-in code");
    const otp = /(\d{6})/.exec(message.html)?.[1];
    expect(otp).toMatch(/^\d{6}$/);

    const signedIn = await postJson("/api/auth/sign-in/email-otp", { email, otp }, ip);
    expect(signedIn.status).toBe(200);
    const cookie = signedIn.headers
      .getSetCookie()
      .map((c: string) => c.split(";")[0])
      .join("; ");
    expect(cookie).toContain("session_token");

    const me = await api("/api/me", { headers: { cookie } });
    expect(me.status).toBe(200);
    const body = await me.json<{ user: { email: string; emailVerified: boolean } }>();
    expect(body.user.email).toBe(email);
    expect(body.user.emailVerified).toBe(true);
  });

  it("rejects a wrong code", async () => {
    const email = "wrong-code@example.com";
    const ip = { "cf-connecting-ip": "203.0.113.11" };
    await postJson("/api/auth/email-otp/send-verification-otp", { email, type: "sign-in" }, ip);
    const res = await postJson("/api/auth/sign-in/email-otp", { email, otp: "000000" }, ip);
    expect(res.ok).toBe(false);
  });

  it("limits OTP sends to 3 per minute per IP", async () => {
    const ip = { "cf-connecting-ip": "203.0.113.12" };
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) {
      const res = await postJson(
        "/api/auth/email-otp/send-verification-otp",
        { email: `limit${i}@example.com`, type: "sign-in" },
        ip,
      );
      statuses.push(res.status);
    }
    expect(statuses).toEqual([200, 200, 200, 429]);
  });
});

describe("while registration is closed", () => {
  const closedEnv = { ...env, REGISTRATION_OPEN: "false" };

  function closedApi(path: string, init?: RequestInit) {
    return app.fetch(new Request(`${BASE}${path}`, init), closedEnv);
  }

  it("reports the status", async () => {
    expect(await (await closedApi("/api/status")).json()).toEqual({ registrationOpen: false });
    expect(await (await api("/api/status")).json()).toEqual({ registrationOpen: true });
  });

  it("refuses to send codes or start OAuth", async () => {
    for (const [path, body] of [
      [
        "/api/auth/email-otp/send-verification-otp",
        { email: "early@example.com", type: "sign-in" },
      ],
      ["/api/auth/sign-in/social", { provider: "github", callbackURL: "/dashboard" }],
    ] as const) {
      const res = await closedApi(path, {
        method: "POST",
        headers: { "content-type": "application/json", ...ORIGIN },
        body: JSON.stringify(body),
      });
      expect(res.status).toBe(403);
    }
    expect(sentMail).toHaveLength(0);
  });

  it("still answers session checks", async () => {
    const res = await closedApi("/api/auth/get-session");
    expect(res.status).toBe(200);
  });
});
