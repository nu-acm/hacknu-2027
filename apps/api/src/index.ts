import type { D1Database, Fetcher } from "@cloudflare/workers-types";
import type { ErrorResponse, HealthResponse, MeResponse } from "@hacknu-2027/shared";
import { Hono } from "hono";

import { type AuthEnv, createAuth } from "./lib/auth";

export type Bindings = AuthEnv & {
  DB: D1Database;
  ASSETS: Fetcher;
};

type Variables = {
  auth: ReturnType<typeof createAuth>;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>().basePath("/api");

const routes = app
  .use(async (c, next) => {
    c.set("auth", createAuth(c.env));
    await next();
  })
  .on(["GET", "POST"], "/auth/*", (c) => c.var.auth.handler(c.req.raw))
  .get("/health", (c) => c.json({ ok: true } satisfies HealthResponse))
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
