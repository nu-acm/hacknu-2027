import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { LogoMark } from "@/components/logo-mark";
import { buttonVariants } from "@/components/ui/button";
import { sessionQuery, statusQuery } from "@/lib/queries";

export function SiteHeader() {
  const { data: session } = useQuery(sessionQuery);
  const { data: status } = useQuery(statusQuery);

  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
        >
          <LogoMark className="size-7" />
          <span>
            HackNU<span className="text-muted-foreground">/27</span>
          </span>
        </Link>
        <nav aria-label="Main">
          {!status?.registrationOpen ? null : session ? (
            <Link to="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Dashboard
            </Link>
          ) : (
            <Link to="/sign-in" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
