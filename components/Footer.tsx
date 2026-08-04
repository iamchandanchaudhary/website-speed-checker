import Link from "next/link";
import {
  GitHubIcon,
  GmailIcon,
  InstagramIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "./icons";

const socialLinks = [
  {
    name: "LinkedIn",
    Icon: LinkedInIcon,
    href: "https://www.linkedin.com/in/chandan--chaudhary/",
  },
  {
    name: "Instagram",
    Icon: InstagramIcon,
    href: "https://www.instagram.com/_.chandan_chaudhary/",
  },
  {
    name: "GitHub",
    Icon: GitHubIcon,
    href: "https://github.com/iamchandanchaudhary",
  },
  {
    name: "Gmail",
    Icon: GmailIcon,
    href: "mailto:chandanchaudhary533@gmail.com",
  },
  {
    name: "YouTube",
    Icon: YouTubeIcon,
    href: "https://www.youtube.com/@c2explains",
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
            href="https://www.chandanchaudhary.in/"
            target="_blank"
            rel="noreferrer noopener"
          >
            Chandan Chaudhary
          </a>{" "}
          — a software developer.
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
