import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { renderApp } from "./render-app";

const auth = vi.hoisted(() => {
  const state = {
    session: null as null | { user: { id: string; email: string } },
    registrationOpen: true,
  };
  return {
    state,
    getSession: vi.fn(async () => ({ data: state.session, error: null })),
    sendVerificationOtp: vi.fn(async () => ({ data: { success: true }, error: null })),
    signInEmailOtp: vi.fn(async ({ email }: { email: string; otp: string }) => {
      state.session = { user: { id: "u1", email } };
      return { data: { token: "t" }, error: null };
    }),
    social: vi.fn(async () => ({ data: null, error: null })),
    signOut: vi.fn(async () => ({ data: { success: true }, error: null })),
  };
});

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    getSession: auth.getSession,
    emailOtp: { sendVerificationOtp: auth.sendVerificationOtp },
    signIn: { emailOtp: auth.signInEmailOtp, social: auth.social },
    signOut: auth.signOut,
  },
}));

vi.mock("@/lib/api", () => ({
  api: {
    status: {
      $get: vi.fn(async () => Response.json({ registrationOpen: auth.state.registrationOpen })),
    },
    health: { $get: vi.fn(async () => Response.json({ ok: true })) },
    me: {
      $get: vi.fn(async () =>
        Response.json({
          user: {
            id: "u1",
            name: "",
            email: "participant@example.com",
            emailVerified: true,
            image: null,
            createdAt: "2026-12-09T00:00:00.000Z",
          },
        }),
      ),
    },
  },
}));

beforeEach(() => {
  auth.state.session = null;
  auth.state.registrationOpen = true;
  vi.clearAllMocks();
});

describe("/dashboard", () => {
  it("redirects to /sign-in when signed out", async () => {
    const { router } = renderApp("/dashboard");
    expect(
      await screen.findByRole("heading", { name: "Sign in to HackNU/27" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/sign-in");
    expect(router.state.location.search).toEqual({ redirect: "/dashboard" });
  });
});

describe("/sign-in", () => {
  it("puts Google first, then GitHub, then the email option", async () => {
    renderApp("/sign-in");
    await screen.findByRole("heading", { name: "Sign in to HackNU/27" });
    const buttons = screen.getAllByRole("button").map((b) => b.textContent?.trim());
    expect(buttons.slice(0, 3)).toEqual([
      "Continue with Google",
      "Continue with GitHub",
      "Email me a sign-in code",
    ]);
  });

  it("rejects an invalid email with the shared schema", async () => {
    const user = userEvent.setup();
    renderApp("/sign-in");
    const email = await screen.findByLabelText("Email");
    await user.type(email, "not-an-email");
    await user.click(screen.getByRole("button", { name: "Email me a sign-in code" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveFocus();
    expect(auth.sendVerificationOtp).not.toHaveBeenCalled();
  });

  it("sends a code, then signs in with the 6-digit code", async () => {
    const user = userEvent.setup();
    const { router } = renderApp("/sign-in");

    await user.type(await screen.findByLabelText("Email"), "  Participant@Example.com ");
    await user.click(screen.getByRole("button", { name: "Email me a sign-in code" }));

    expect(auth.sendVerificationOtp).toHaveBeenCalledWith({
      email: "participant@example.com",
      type: "sign-in",
    });

    const code = await screen.findByLabelText("Sign-in code");
    expect(code).toHaveAttribute("autocomplete", "one-time-code");
    expect(code).toHaveAttribute("inputmode", "numeric");
    expect(code).toHaveFocus();
    expect(
      screen.getByText(/We sent a 6-digit code to participant@example.com/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Use a different email" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Resend code/ })).toBeDisabled();

    await user.click(code);
    await user.paste("123456");

    await waitFor(() =>
      expect(auth.signInEmailOtp).toHaveBeenCalledWith({
        email: "participant@example.com",
        otp: "123456",
      }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe("/dashboard"));
    expect(
      await screen.findByText("participant@example.com", { selector: "dd" }),
    ).toBeInTheDocument();
  });

  it("goes back to the email step to change the address", async () => {
    const user = userEvent.setup();
    renderApp("/sign-in");
    await user.type(await screen.findByLabelText("Email"), "a@example.com");
    await user.click(screen.getByRole("button", { name: "Email me a sign-in code" }));
    await user.click(await screen.findByRole("button", { name: "Use a different email" }));
    expect(await screen.findByLabelText("Email")).toHaveValue("a@example.com");
  });
});

describe("before registration opens", () => {
  beforeEach(() => {
    auth.state.registrationOpen = false;
  });

  it("shows coming soon with no sign-in link", async () => {
    renderApp("/");
    expect(await screen.findByText("Coming soon")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /sign in/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "acmsc@nu.edu.kz" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Telegram: HackNU" })).toHaveAttribute(
      "href",
      "https://t.me/HackNU",
    );
  });

  it.each(["/sign-in", "/dashboard"])("redirects %s to the home page", async (path) => {
    const { router } = renderApp(path);
    expect(await screen.findByText("Coming soon")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });

  it("keeps the policy pages reachable", async () => {
    renderApp("/privacy");
    expect(await screen.findByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
  });
});
