import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { meQuery, registrationIsOpen, sessionQuery } from "@/lib/queries";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard | HackNU/27" }, { name: "robots", content: "noindex" }],
  }),
  beforeLoad: async ({ context, location }) => {
    if (!(await registrationIsOpen(context.queryClient))) throw redirect({ to: "/" });
    const session = await context.queryClient.ensureQueryData(sessionQuery);
    if (!session) {
      throw redirect({ to: "/sign-in", search: { redirect: location.href } });
    }
  },
  component: DashboardPage,
});

function DashboardPage() {
  const me = useQuery(meQuery);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    queryClient.setQueryData(sessionQuery.queryKey, null);
    queryClient.removeQueries({ queryKey: meQuery.queryKey });
    await navigate({ to: "/sign-in" });
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Dashboard</h1>

      {me.isPending ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Spinner /> Loading your profile
        </p>
      ) : me.isError ? (
        <Alert variant="destructive">
          <AlertTitle>Couldn't load your profile</AlertTitle>
          <AlertDescription>{me.error.message}</AlertDescription>
        </Alert>
      ) : (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>{me.data.user.name || me.data.user.email}</CardTitle>
            <CardDescription>Data from GET /api/me</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="break-all">{me.data.user.email}</dd>
              <dt className="text-muted-foreground">Verified</dt>
              <dd>{me.data.user.emailVerified ? "Yes" : "No"}</dd>
              <dt className="text-muted-foreground">Member since</dt>
              <dd>
                <time dateTime={me.data.user.createdAt}>
                  {new Date(me.data.user.createdAt).toLocaleDateString(undefined, {
                    dateStyle: "long",
                  })}
                </time>
              </dd>
            </dl>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={signOut} disabled={signingOut}>
              {signingOut && <Spinner />}
              Sign out
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
