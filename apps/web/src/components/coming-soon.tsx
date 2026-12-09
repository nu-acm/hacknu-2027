const SOCIAL_LINKS = [
  { label: "Telegram: HackNU", href: "https://t.me/HackNU" },
  { label: "Telegram: HackNU chat", href: "https://t.me/hacknu_chat" },
  { label: "Telegram: NU ACM", href: "https://t.me/nuacmsc" },
  { label: "Instagram", href: "https://www.instagram.com/nuacmsc/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/nuacmsc" },
];

export function ComingSoon() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-16">
      <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
        Coming soon
      </p>
      <h1 className="font-heading text-5xl font-semibold tracking-tight sm:text-6xl">
        HackNU<span className="text-muted-foreground">/27</span>
      </h1>
      <p className="max-w-prose text-lg text-muted-foreground">
        The student hackathon by the NU ACM Student Chapter at Nazarbayev University, Astana.
        Registration isn't open yet.
      </p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              rel="noopener"
              className="font-medium underline-offset-4 hover:underline"
            >
              {link.label}
            </a>
          </li>
        ))}
        <li>
          <a
            href="mailto:acmsc@nu.edu.kz"
            className="font-medium underline-offset-4 hover:underline"
          >
            acmsc@nu.edu.kz
          </a>
        </li>
      </ul>
    </div>
  );
}
