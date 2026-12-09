import { OTP_EXPIRES_IN_SECONDS } from "@hacknu-2027/shared";

export const OTP_EMAIL_SUBJECT = "Your HackNU 2027 sign-in code";

export function otpEmailHtml(otp: string): string {
  const minutes = Math.round(OTP_EXPIRES_IN_SECONDS / 60);
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;background:#fff">
    <p style="margin:0 0 16px">Here is your HackNU 2027 sign-in code:</p>
    <p style="margin:0 0 16px;font-size:32px;font-weight:700;letter-spacing:8px;font-family:ui-monospace,Menlo,monospace">${otp}</p>
    <p style="margin:0 0 16px">The code is valid for ${minutes} minutes.</p>
    <p style="margin:0;color:#555;font-size:14px">If you didn't ask for this code, you can safely ignore this email.</p>
  </body>
</html>`;
}
