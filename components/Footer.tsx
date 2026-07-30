import Link from "next/link";
import {
  BehanceIcon,
  DribbbleIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  PinterestIcon,
} from "./icons";

const socialLinks = [
  {
    name: "Facebook",
    Icon: FacebookIcon,
    href: "https://www.facebook.com/2DigitInnovations",
  },
  {
    name: "Instagram",
    Icon: InstagramIcon,
    href: "https://www.instagram.com/2digitinnovations/",
  },
  {
    name: "LinkedIn",
    Icon: LinkedInIcon,
    href: "https://www.linkedin.com/company/2digitinnovations/",
  },
  {
    name: "Dribbble",
    Icon: DribbbleIcon,
    href: "https://dribbble.com/2digitinnovations",
  },
  {
    name: "Behance",
    Icon: BehanceIcon,
    href: "https://www.behance.net/2digitinnovations",
  },
  {
    name: "Pinterest",
    Icon: PinterestIcon,
    href: "https://in.pinterest.com/2digitinnovations/_created/",
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Developed by{" "}
          <a
            className="text-white transition-colors hover:text-gray-400"
            href="https://2digitinnovations.com"
            target="_blank"
            rel="noreferrer noopener"
          >
            2DigitInnovations
          </a>{" "}
          — a software development company.
        </p>

        <div className="flex flex-wrap gap-2.5">
          {socialLinks.map(({ name, Icon, href }) => (
            <Link
              key={name}
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={name}
              title={name}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors hover:border-fg hover:text-fg"
            >
              <Icon className="size-4" />
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
