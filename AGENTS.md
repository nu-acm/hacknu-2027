<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

# HackNU/27

Registration site for HackNU/27, the student hackathon by the NU ACM Student Chapter at Nazarbayev University. A React SPA and a Hono API ship together as one Cloudflare Worker ("hacknu-2027") with a D1 database ("hacknu-2027-db") on the acmsc Cloudflare account. Sign-in uses Better Auth: Google, GitHub, and email one-time codes (no passwords).

## Layout

- `apps/web` (`@hacknu-2027/web`): Vite + React SPA. TanStack Router (file routes in `src/routes`, generated `src/routeTree.gen.ts`), TanStack Query, shadcn components on UI SDK (`src/components/ui`), Better Auth React client (`src/lib/auth-client.ts`), typed Hono RPC client (`src/lib/api.ts`).
- `apps/api` (`@hacknu-2027/api`): Hono on Cloudflare Workers. Source-only package so web can import `AppType`. Routes in `src/index.ts` under `/api`; Better Auth factory in `src/lib/auth.ts`; Drizzle schema in `src/db`; migrations in `drizzle/`; Worker config in `wrangler.jsonc`. It also serves `apps/web/dist` as static assets (SPA fallback; `/api/*` and `/.well-known/*` run the Worker first, so unknown `/.well-known` paths get a real 404).
- `packages/shared` (`@hacknu-2027/shared`): source-only Zod schemas and types used by both apps (email, 6-digit OTP, API payloads).
- `gas/`: the Google Apps Script mailer (`Code.gs`, deployed as is) and its deploy notes.

## Commands

- `vp install`: install dependencies (pnpm via vp).
- `vp run dev`: web on http://localhost:5173 and the API (`wrangler dev`) on http://localhost:8787 together. Use the 5173 URL; Vite proxies `/api` to the Worker so cookies and OAuth callbacks stay on one origin.
- `vp check`: format, lint (type-aware Oxlint), and type-check. There is no separate `tsc` step. `vp check --fix` applies fixes.
- `vp test`: all tests from the root (each package runs with its own config). `vp run -r build`: build.
- `vp run cf-typegen`: regenerate `apps/api/worker-configuration.d.ts` after changing `wrangler.jsonc`.
- `vp run db:auth-schema`: regenerate the Better Auth tables (`src/db/auth-schema.ts`) after changing auth plugins or options. Keep the pinned `auth@` version in the task equal to the installed `better-auth` version.
- `vp run db:generate`: generate a Drizzle migration from the schema.
- `vp run db:migrate:local`: apply migrations to the local D1 (`.wrangler/state`). Run it once after cloning.
- `vp run db:migrate:remote`: apply migrations to the production D1. CI does this on push to `main` once the repo variable `DEPLOY_ENABLED` is `true`.
- `vp run deploy`: build web, then `wrangler deploy`. CI does this on push to `main` once the repo variable `DEPLOY_ENABLED` is `true`.

## Env and secrets

- Worker env: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GAS_URL`, `GAS_SECRET`. They are listed in `wrangler.jsonc` under `secrets.required`, which also drives type generation.
- Local values live in `apps/api/.dev.vars` (gitignored; copy `.dev.vars.example`). `BETTER_AUTH_URL` is `http://localhost:5173` locally. With `GAS_URL` empty, OTP codes are logged to the `wrangler dev` console instead of emailed.
- Production values are Worker secrets (`vpx wrangler secret put <NAME>` in `apps/api`). `BETTER_AUTH_URL` is `https://hacknu.nuacm.kz`.
- `REGISTRATION_OPEN` (a plain var in `wrangler.jsonc`, not a secret): while it's `"false"` the site shows a coming-soon page, `/sign-in` and `/dashboard` redirect home, and the auth API only answers `get-session` and `sign-out` (403 otherwise). Set it to `"true"` and push to open registration. Local `.dev.vars` sets it to `true`.
- The site is served only at https://hacknu.nuacm.kz (custom domain in `wrangler.jsonc`; the workers.dev and preview URLs are off).
- Cloudflare: always the acmsc account (`account_id` is pinned in `wrangler.jsonc`). Never print or commit secrets.

## Gotchas

- Worker tests use `@cloudflare/vitest-plugin`, not `@cloudflare/vitest-pool-workers` (renamed, Vitest 4 only, crashes under vp's Vitest 5). Call the Worker with `exports.default.fetch()` from `cloudflare:workers`; `SELF` is deprecated. Tests import from `vite-plus/test`, not `vitest` (enforced by the `vite-plus/prefer-vite-plus-imports` lint rule).
- Resolve paths in package `vite.config.ts` files with `resolve(import.meta.dirname, ...)`. Relative paths break when tests run from the root projects config.
- In API source, import binding types explicitly (`import type { D1Database } from "@cloudflare/workers-types"`) instead of relying on worker globals. The web app type-checks the API source without those globals, and RPC outputs would silently become `any`. `apps/web/src/lib/api.typecheck.ts` fails `vp check` if that happens.
- Better Auth is built per request (`createAuth(env)`); Workers only expose env inside a request. `apps/api/auth.cli.ts` exists only for the Better Auth CLI.
- Rate limiting uses database storage (in-memory limits don't hold across isolates) and is enabled in every environment. OTP sends are limited to 3 per minute per IP (`cf-connecting-ip`), because each one spends Gmail quota.
- `vp check` ignores vendored and generated files (`.claude/**`, `worker-configuration.d.ts`, `routeTree.gen.ts`, `drizzle/meta`, `gas/Code.gs`); see the root `vite.config.ts`.
- pnpm 12 permissions are in `pnpm-workspace.yaml`: `allowBuilds` for esbuild and workerd, and `permissions.<pkg>.skills` for direct dependencies that bundle agent skills (synced into `.claude/skills` as gitignored symlinks). Approve skills only for direct dependencies; ask before approving an indirect one.

## Conventions

- Conventional Commits with a one-line message, for example `fix(auth): reject expired sessions`.
- Use `vp` and `vpx` for everything. Never `npx`, Turborepo, ESLint, Prettier, Husky, or lint-staged. The pre-commit hook (`.vite-hooks/pre-commit`) runs `vp check --fix` on staged files.
- Write workspace dependencies as `"workspace:*"` directly in `package.json` (`vp add` would put them in the catalog).
