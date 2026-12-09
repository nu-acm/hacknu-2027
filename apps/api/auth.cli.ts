// Config for the Better Auth CLI only (`vp run db:auth-schema`). The Worker builds its
// instance per request with createAuth(env); the CLI just needs the same plugins and options.
import type { D1Database } from "@cloudflare/workers-types";

import { createAuth } from "./src/lib/auth";

export const auth = createAuth({
  DB: {} as D1Database,
  BETTER_AUTH_SECRET: "cli-placeholder-secret-cli-placeholder-secret",
  BETTER_AUTH_URL: "http://localhost:5173",
  GITHUB_CLIENT_ID: "cli",
  GITHUB_CLIENT_SECRET: "cli",
  GOOGLE_CLIENT_ID: "cli",
  GOOGLE_CLIENT_SECRET: "cli",
  GAS_URL: "",
  GAS_SECRET: "",
});
