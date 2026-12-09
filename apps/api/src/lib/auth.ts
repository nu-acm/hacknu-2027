import type { D1Database } from "@cloudflare/workers-types";
import { OTP_EXPIRES_IN_SECONDS, OTP_LENGTH } from "@hacknu-2027/shared";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/d1";

import * as schema from "../db/schema";
import { sendMail } from "./mail";
import { OTP_EMAIL_SUBJECT, otpEmailHtml } from "./otp-email";

export type AuthEnv = {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GAS_URL: string;
  GAS_SECRET: string;
};

export const TRUSTED_ORIGINS = [
  "http://localhost:5173",
  "https://hacknu-2027.acmsc.workers.dev",
  "https://hacknu.nuacm.kz",
];

// Workers only expose env per request, so build a fresh instance for each one.
export function createAuth(env: AuthEnv) {
  return betterAuth({
    appName: "HackNU 2027",
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: TRUSTED_ORIGINS,
    database: drizzleAdapter(drizzle(env.DB, { schema }), { provider: "sqlite", schema }),
    emailAndPassword: { enabled: false },
    socialProviders: {
      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
      },
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    },
    plugins: [
      emailOTP({
        otpLength: OTP_LENGTH,
        expiresIn: OTP_EXPIRES_IN_SECONDS,
        rateLimit: { window: 60, max: 3 },
        async sendVerificationOTP({ email, otp, type }) {
          if (!env.GAS_URL) {
            console.log(`[email-otp] ${type} code for ${email}: ${otp}`);
            return;
          }
          // Better Auth awaits this and logs a thrown error instead of failing the request.
          await sendMail(env, { to: email, subject: OTP_EMAIL_SUBJECT, html: otpEmailHtml(otp) });
        },
      }),
    ],
    rateLimit: {
      // Off outside production by default; enable it everywhere so dev and tests match prod.
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/email-otp/send-verification-otp": { window: 60, max: 3 },
        "/sign-in/email-otp": { window: 60, max: 10 },
      },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
