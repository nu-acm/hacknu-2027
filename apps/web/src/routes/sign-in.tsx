import { emailSchema, OTP_LENGTH, otpSchema } from "@hacknu-2027/shared";
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { z } from "zod";

import { GitHubIcon, GoogleIcon } from "@/components/brand-icons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { registrationIsOpen, sessionQuery } from "@/lib/queries";

const RESEND_COOLDOWN_SECONDS = 30;

const searchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
  error: z.string().optional().catch(undefined),
});

// Only follow same-site paths, so ?redirect= can't send people to another origin.
function safeRedirect(target: string | undefined): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) return "/dashboard";
  return target;
}

export const Route = createFileRoute("/sign-in")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [{ title: "Sign in | HackNU/27" }, { name: "robots", content: "noindex" }],
  }),
  beforeLoad: async ({ context, search }) => {
    if (!(await registrationIsOpen(context.queryClient))) throw redirect({ to: "/" });
    const session = await context.queryClient.ensureQueryData(sessionQuery);
    if (session) throw redirect({ href: safeRedirect(search.redirect) });
  },
  component: SignInPage,
});

function SignInPage() {
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const destination = safeRedirect(search.redirect);

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [socialPending, setSocialPending] = useState<"google" | "github" | null>(null);
  const [socialError, setSocialError] = useState<string | null>(
    search.error ? oauthErrorMessage(search.error) : null,
  );

  async function signInWith(provider: "google" | "github") {
    setSocialError(null);
    setSocialPending(provider);
    const callbackURL = new URL(destination, window.location.origin).href;
    const errorCallbackURL = new URL("/sign-in", window.location.origin).href;
    const { error } = await authClient.signIn.social({ provider, callbackURL, errorCallbackURL });
    if (error) {
      setSocialPending(null);
      setSocialError(error.message ?? "Could not start sign-in. Try again.");
    }
  }

  async function onSignedIn() {
    await queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
    await navigate({ href: destination });
  }

  return (
    <div className="flex flex-1 items-start justify-center px-4 py-10 sm:items-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1 className="font-heading text-xl font-semibold">Sign in to HackNU/27</h1>
          </CardTitle>
          <CardDescription>New here? Signing in creates your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="gap-5">
            {socialError && (
              <Alert variant="destructive">
                <AlertDescription>{socialError}</AlertDescription>
              </Alert>
            )}
            <div className="flex flex-col gap-3">
              <Button
                size="lg"
                onClick={() => signInWith("google")}
                disabled={socialPending !== null}
              >
                {socialPending === "google" ? <Spinner /> : <GoogleIcon />}
                Continue with Google
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => signInWith("github")}
                disabled={socialPending !== null}
              >
                {socialPending === "github" ? <Spinner /> : <GitHubIcon />}
                Continue with GitHub
              </Button>
            </div>

            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
              or
            </FieldSeparator>

            {step === "email" ? (
              <EmailStep
                defaultEmail={email}
                onSent={(sentTo) => {
                  setEmail(sentTo);
                  setStep("code");
                }}
              />
            ) : (
              <CodeStep
                email={email}
                onChangeEmail={() => setStep("email")}
                onSignedIn={onSignedIn}
              />
            )}
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
}

function oauthErrorMessage(code: string): string {
  if (code === "access_denied") return "Sign-in was cancelled.";
  return "Sign-in didn't complete. Try again or use another method.";
}

function EmailStep({
  defaultEmail,
  onSent,
}: {
  defaultEmail: string;
  onSent: (email: string) => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const errorId = `${id}-error`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(new FormData(event.currentTarget).get("email"));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      inputRef.current?.focus();
      return;
    }
    setError(null);
    setPending(true);
    const { error: sendError } = await authClient.emailOtp.sendVerificationOtp({
      email: parsed.data,
      type: "sign-in",
    });
    setPending(false);
    if (sendError) {
      setError(
        sendError.status === 429
          ? "Too many codes requested. Wait a minute and try again."
          : (sendError.message ?? "Could not send the code. Try again."),
      );
      inputRef.current?.focus();
      return;
    }
    onSent(parsed.data);
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-label="Sign in with an email code">
      <FieldGroup className="gap-4">
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            ref={inputRef}
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            enterKeyHint="send"
            placeholder="you@example.com"
            defaultValue={defaultEmail}
            required
            aria-invalid={error ? true : false}
            aria-describedby={error ? errorId : undefined}
          />
          <FieldError id={errorId}>{error}</FieldError>
        </Field>
        <Button type="submit" variant="secondary" size="lg" disabled={pending}>
          {pending && <Spinner />}
          Email me a sign-in code
        </Button>
      </FieldGroup>
    </form>
  );
}

function CodeStep({
  email,
  onChangeEmail,
  onSignedIn,
}: {
  email: string;
  onChangeEmail: () => void;
  onSignedIn: () => Promise<void>;
}) {
  const id = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState(`We sent a ${OTP_LENGTH}-digit code to ${email}.`);
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function verify(value: string) {
    if (pending) return;
    const parsed = otpSchema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? `Enter the ${OTP_LENGTH}-digit code.`);
      document.getElementById(`${id}-otp`)?.focus();
      return;
    }
    setError(null);
    setPending(true);
    const { error: verifyError } = await authClient.signIn.emailOtp({ email, otp: parsed.data });
    if (verifyError) {
      setPending(false);
      setCode("");
      setError(
        verifyError.status === 429
          ? "Too many attempts. Wait a minute and try again."
          : "That code didn't work. Check it, or send a new one.",
      );
      document.getElementById(`${id}-otp`)?.focus();
      return;
    }
    await onSignedIn();
  }

  async function resend() {
    setResending(true);
    setError(null);
    const { error: sendError } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "sign-in",
    });
    setResending(false);
    if (sendError) {
      setError(
        sendError.status === 429
          ? "Too many codes requested. Wait a minute and try again."
          : (sendError.message ?? "Could not send a new code."),
      );
      return;
    }
    setCode("");
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setStatus(`We sent a new code to ${email}.`);
    document.getElementById(`${id}-otp`)?.focus();
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void verify(code);
      }}
      aria-label="Enter your sign-in code"
    >
      <FieldGroup className="gap-4">
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor={`${id}-otp`}>Sign-in code</FieldLabel>
          <FieldDescription id={hintId} role="status">
            {status} It may take a minute to arrive.
          </FieldDescription>
          <InputOTP
            id={`${id}-otp`}
            name="otp"
            maxLength={OTP_LENGTH}
            pattern="digits"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            autoFocus
            value={code}
            onValueChange={(value) => {
              setCode(value);
              if (error) setError(null);
            }}
            onValueCommit={(value) => void verify(value)}
            disabled={pending}
            aria-invalid={error ? true : false}
            aria-describedby={error ? `${hintId} ${errorId}` : hintId}
            containerClassName="justify-center"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <FieldError id={errorId}>{error}</FieldError>
        </Field>
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner />}
          Sign in
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button type="button" variant="link" size="sm" className="px-0" onClick={onChangeEmail}>
            Use a different email
          </Button>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="px-0"
            onClick={resend}
            disabled={cooldown > 0 || resending}
          >
            {resending && <Spinner />}
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
