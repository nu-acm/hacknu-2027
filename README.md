# HackNU/27

Registration site for HackNU/27: a React SPA and a Hono API on one Cloudflare Worker, with Better Auth (Google, GitHub, email codes) and D1.

```bash
vp install
vp run db:migrate:local   # once, creates the local D1 tables
cp apps/api/.dev.vars.example apps/api/.dev.vars   # then fill in the values
vp run dev                # http://localhost:5173
```

`vp check` and `vp test` validate changes. See [AGENTS.md](AGENTS.md) for the layout, tasks, env, and gotchas, and [gas/README.md](gas/README.md) for the mailer.
