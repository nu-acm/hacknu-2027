import { MailIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

import { InstagramIcon, LinkedInIcon, TelegramIcon } from "@/components/brand-icons";
import { LogoMark } from "@/components/logo-mark";

type ContactLink = {
  /** The network, announced before the label when the icon alone tells it apart. */
  network?: string;
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const CONTACT_LINKS: ContactLink[] = [
  { network: "Telegram", label: "HackNU", href: "https://t.me/HackNU", icon: TelegramIcon },
  {
    network: "Telegram",
    label: "HackNU chat",
    href: "https://t.me/hacknu_chat",
    icon: TelegramIcon,
  },
  { network: "Telegram", label: "NU ACM", href: "https://t.me/nuacmsc", icon: TelegramIcon },
  { label: "Instagram", href: "https://www.instagram.com/nuacmsc/", icon: InstagramIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/nuacmsc", icon: LinkedInIcon },
  { label: "acmsc@nu.edu.kz", href: "mailto:acmsc@nu.edu.kz", icon: MailIcon },
];

export function ComingSoon() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-16">
      <LogoMark className="size-20" />
      <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
        Coming soon
      </p>
      <h1 className="font-heading text-5xl font-semibold tracking-tight sm:text-6xl">
        HackNU<span className="text-muted-foreground">/27</span>
      </h1>
      <p className="max-w-prose text-lg text-muted-foreground">
        The 10th annual 24-hour student hackathon by the NU ACM Student Chapter at Nazarbayev
        University, Astana. Registration isn't open yet.
      </p>
      <ul className="flex flex-wrap gap-x-6 gap-y-3">
        {CONTACT_LINKS.map(({ network, label, href, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              rel={href.startsWith("mailto:") ? undefined : "noopener"}
              aria-label={network ? `${network}: ${label}` : undefined}
              className="inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
            >
              <Icon className="size-4" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
