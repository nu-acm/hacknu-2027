import { vi } from "vite-plus/test";

// Shared by test files through `vi.mock("@/lib/...", () => import("./mocks").then(...))`, so the
// factories and the tests see the same `auth` instance.
const state = {
  session: null as null | { user: { id: string; email: string } },
  registrationOpen: true,
};

export const auth = {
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

export function resetMocks() {
  state.session = null;
  state.registrationOpen = true;
  vi.clearAllMocks();
}

export const authClientModule = {
  authClient: {
    getSession: auth.getSession,
    emailOtp: { sendVerificationOtp: auth.sendVerificationOtp },
    signIn: { emailOtp: auth.signInEmailOtp, social: auth.social },
    signOut: auth.signOut,
  },
};

export const apiModule = {
  api: {
    status: {
      $get: vi.fn(async () => Response.json({ registrationOpen: state.registrationOpen })),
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
};
