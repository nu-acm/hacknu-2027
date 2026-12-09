import { type QueryClient, queryOptions } from "@tanstack/react-query";

import { api } from "./api";
import { authClient } from "./auth-client";

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: async () => {
    const { data, error } = await authClient.getSession();
    if (error) throw new Error(error.message ?? "Could not load the session");
    return data ?? null;
  },
  staleTime: 30_000,
});

export const statusQuery = queryOptions({
  queryKey: ["status"],
  queryFn: async () => {
    const res = await api.status.$get();
    if (!res.ok) throw new Error(`Status check failed (HTTP ${res.status})`);
    return res.json();
  },
  staleTime: 60_000,
});

// Route guards treat an unreachable API as closed, so nobody lands on a broken sign-in page.
export async function registrationIsOpen(queryClient: QueryClient): Promise<boolean> {
  try {
    return (await queryClient.ensureQueryData(statusQuery)).registrationOpen;
  } catch {
    return false;
  }
}

export const healthQuery = queryOptions({
  queryKey: ["health"],
  queryFn: async () => {
    const res = await api.health.$get();
    if (!res.ok) throw new Error(`Health check failed (HTTP ${res.status})`);
    return res.json();
  },
  retry: 1,
});

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: async () => {
    const res = await api.me.$get();
    if (res.status !== 200) {
      const status: number = res.status;
      throw new Error(
        status === 401 ? "You are signed out." : `Could not load your profile (HTTP ${status})`,
      );
    }
    return res.json();
  },
});
