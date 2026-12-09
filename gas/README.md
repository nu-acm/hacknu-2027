# HackNU 2027 mailer (Google Apps Script)

The Worker sends sign-in codes through this Apps Script web app, which sends mail with `MailApp` from the Google account that owns the script. `Code.gs` is a verbatim copy of the deployed script. If you change it, redeploy (see step 5).

## Contract

- Request: `POST` to the `/exec` URL with a JSON body `{ "secret", "to", "subject", "html" }`. The secret travels in the body because `doPost` can't read request headers.
- Response: `{ "ok": true, "remainingQuota": number }` on success, or `{ "ok": false, "error": string }`.
- `/exec` answers with a 302 redirect to `script.googleusercontent.com`; the Worker's `sendMail` (`apps/api/src/lib/mail.ts`) follows it.
- A plain `GET` on `/exec` returns `{ "ok": true, "service": "hacknu-2027" }`, which shows the deployment is live without sending mail.

## Deploy

1. Go to https://script.google.com and create a new project (signed in as the account that should send the mail).
2. Replace the contents of `Code.gs` with this folder's `Code.gs`.
3. Project Settings > Script Properties: add `GAS_SECRET` with a long random value (for example `openssl rand -base64 32`).
4. Deploy > New deployment > type "Web app":
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize the requested scopes, then copy the web app URL ending in `/exec`. After editing the code later, use Deploy > Manage deployments > Edit > New version so the `/exec` URL stays the same.
6. Put the URL in the Worker's `GAS_URL` and the same secret in the Worker's `GAS_SECRET`:
   - Local: `apps/api/.dev.vars`
   - Production: `vpx wrangler secret put GAS_URL` and `vpx wrangler secret put GAS_SECRET` (run in `apps/api`).

Leave `GAS_URL` empty in `.dev.vars` to skip sending: the Worker then logs each code to the `wrangler dev` console.

## Quota

`MailApp` has a daily recipient quota: about 100 emails per day on a consumer Gmail account (higher on Google Workspace). Every OTP request spends one, which is why the Worker limits OTP sends to 3 per minute per IP. The `remainingQuota` field in each response shows what's left for the day.
