export type MailEnv = {
  GAS_URL: string;
  GAS_SECRET: string;
};

export type MailMessage = {
  to: string;
  subject: string;
  html: string;
};

type GasResponse = { ok: true; remainingQuota: number } | { ok: false; error: string };

// Apps Script doPost cannot read request headers, so the shared secret travels in the body.
// The /exec URL answers with a 302 to googleusercontent.com, which fetch follows.
export async function sendMail(
  env: MailEnv,
  message: MailMessage,
): Promise<{ remainingQuota: number }> {
  const response = await fetch(env.GAS_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret: env.GAS_SECRET, ...message }),
    redirect: "follow",
  });

  let result: GasResponse | undefined;
  try {
    result = (await response.json()) as GasResponse;
  } catch {
    throw new Error(`Mail service returned a non-JSON response (HTTP ${response.status})`);
  }

  if (!response.ok || !result || result.ok !== true) {
    const reason = result && result.ok === false ? result.error : `HTTP ${response.status}`;
    throw new Error(`Mail service failed: ${reason}`);
  }

  return { remainingQuota: result.remainingQuota };
}
