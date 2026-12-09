import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { healthQuery, sessionQuery, statusQuery } from "@/lib/queries";
import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const status = useQuery(statusQuery);

  if (status.isPending) {
    return (
      <p role="status" className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 py-12">
        <Spinner /> Loading
      </p>
    );
  }
  if (!status.data?.registrationOpen) return <ComingSoon />;
  return <OpenHome />;
}

function OpenHome() {
  const health = useQuery(healthQuery);
  const { data: session } = useQuery(sessionQuery);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12">
      <section className="flex flex-col gap-4">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">HackNU/27</h1>
        <p className="max-w-prose text-muted-foreground">
          The 10th annual 24-hour student hackathon by the NU ACM Student Chapter at Nazarbayev
          University, Astana.
        </p>
        <div>
          <Link to={session ? "/dashboard" : "/sign-in"} className={buttonVariants({ size: "lg" })}>
            {session ? "Go to your dashboard" : "Sign in or create an account"}
          </Link>
        </div>
      </section>

      <Card size="sm" className="max-w-sm">
        <CardHeader>
          <CardTitle>API status</CardTitle>
          <CardDescription>Live result of GET /api/health</CardDescription>
        </CardHeader>
        <CardContent>
          <p role="status" className="flex items-center gap-2">
            {health.isPending ? (
              <>
                <Spinner /> Checking
              </>
            ) : health.isError ? (
              <>
                <span aria-hidden="true" className="size-2 rounded-full bg-destructive" />
                Unreachable: {health.error.message}
              </>
            ) : (
              <>
                <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
                {health.data.ok ? "Healthy" : "Unhealthy"}
              </>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
