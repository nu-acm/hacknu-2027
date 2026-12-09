import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address." }));

export const OTP_LENGTH = 6;

export const otpSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), { error: `Enter the ${OTP_LENGTH}-digit code.` });

export const OTP_EXPIRES_IN_SECONDS = 600;

export const sendOtpInputSchema = z.object({ email: emailSchema });
export type SendOtpInput = z.infer<typeof sendOtpInputSchema>;

export const verifyOtpInputSchema = z.object({ email: emailSchema, otp: otpSchema });
export type VerifyOtpInput = z.infer<typeof verifyOtpInputSchema>;

export const statusResponseSchema = z.object({ registrationOpen: z.boolean() });
export type StatusResponse = z.infer<typeof statusResponseSchema>;

export const healthResponseSchema = z.object({ ok: z.literal(true) });
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const meUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  image: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type MeUser = z.infer<typeof meUserSchema>;

export const meResponseSchema = z.object({ user: meUserSchema });
export type MeResponse = z.infer<typeof meResponseSchema>;

export const errorResponseSchema = z.object({ error: z.string() });
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
