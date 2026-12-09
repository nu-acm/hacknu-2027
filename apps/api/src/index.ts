import type { D1Database, Fetcher } from "@cloudflare/workers-types";
import type {
  ErrorResponse,
  HealthResponse,
  MeResponse,
  StatusResponse,
} from "@hacknu-2027/shared";
import { Hono } from "hono";

import { type AuthEnv, createAuth } from "./lib/auth";

export type Bindings = AuthEnv & {
  DB: D1Database;
  ASSETS: Fetcher;
  REGISTRATION_OPEN: string;
};

export function isRegistrationOpen(env: Pick<Bindings, "REGISTRATION_OPEN">): boolean {
  return env.REGISTRATION_OPEN === "true";
}

// Before registration opens, only reading and ending an existing session are allowed, so no
// accounts are created and no sign-in codes spend Gmail quota.
const AUTH_PATHS_WHILE_CLOSED = new Set(["GET /api/auth/get-session", "POST /api/auth/sign-out"]);

type Variables = {
  auth: ReturnType<typeof createAuth>;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>().basePath("/api");

const routes = app
  .use(async (c, next) => {
    c.set("auth", createAuth(c.env));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => {
    if (
      !isRegistrationOpen(c.env) &&
      !AUTH_PATHS_WHILE_CLOSED.has(`${c.req.method} ${c.req.path}`)
    ) {
      return c.json({ error: "Registration isn't open yet." } satisfies ErrorResponse, 403);
    }
    return c.var.auth.handler(c.req.raw);
  })
  .get("/health", (c) => c.json({ ok: true } satisfies HealthResponse))
  .get("/status", (c) =>
    c.json({ registrationOpen: isRegistrationOpen(c.env) } satisfies StatusResponse),
  )
  .get("/me", async (c) => {
    const session = await c.var.auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) {
      return c.json({ error: "Unauthorized" } satisfies ErrorResponse, 401);
    }
    const { user } = session;
    const body: MeResponse = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image ?? null,
        createdAt: user.createdAt.toISOString(),
      },
    };
    return c.json(body, 200);
  });

export type AppType = typeof routes;

export default app;
