import { resolve } from "node:path";

import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

// Resolve from this file, not the cwd: the root `vp test` runs this config as a project.
const configPath = resolve(import.meta.dirname, "wrangler.jsonc");
const migrationsDir = resolve(import.meta.dirname, "drizzle");

export default defineConfig({
  plugins: [
    cloudflareTest(async () => ({
      wrangler: { configPath },
      miniflare: {
        bindings: {
          TEST_MIGRATIONS: await readD1Migrations(migrationsDir),
          BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-0000",
          BETTER_AUTH_URL: "http://localhost:5173",
          GITHUB_CLIENT_ID: "test",
          GITHUB_CLIENT_SECRET: "test",
          GOOGLE_CLIENT_ID: "test",
          GOOGLE_CLIENT_SECRET: "test",
          GAS_URL: "https://gas.example.test/exec",
          GAS_SECRET: "test",
          REGISTRATION_OPEN: "true",
        },
      },
    })),
  ],
  run: {
    tasks: {
      dev: { command: "wrangler dev --port 8787", cache: false },
      test: "vp test",
      "cf-typegen": "wrangler types",
      "db:auth-schema":
        "vpx auth@1.7.30 generate --config auth.cli.ts --output src/db/auth-schema.ts -y",
      "db:generate": "drizzle-kit generate",
      "db:migrate:local": {
        command: "wrangler d1 migrations apply hacknu-2027-db --local",
        cache: false,
      },
      "db:migrate:remote": {
        command: "wrangler d1 migrations apply hacknu-2027-db --remote",
        cache: false,
      },
      deploy: {
        command: "wrangler deploy",
        dependsOn: ["@hacknu-2027/web#build"],
        cache: false,
      },
    },
  },
  test: {
    name: "api",
    setupFiles: [resolve(import.meta.dirname, "test/apply-migrations.ts")],
  },
});
