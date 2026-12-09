import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <nav
        aria-label="Legal"
        className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted-foreground"
      >
        <span>NU ACM Student Chapter</span>
        <Link to="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
          Privacy Policy
        </Link>
        <Link to="/terms" className="underline-offset-4 hover:text-foreground hover:underline">
          Terms of Service
        </Link>
      </nav>
    </footer>
  );
}
