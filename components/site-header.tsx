import Link from "next/link";

import { GaugeIcon } from "./icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-on-brand">
            <GaugeIcon className="size-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight">
              Website Speed Checker
            </span>
            <span className="mt-0.5 text-[11px] text-faint">
              Powered by Google Lighthouse
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          <a
            href="#how-it-works"
            className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:bg-surface hover:text-fg sm:block"
          >
            How it works
          </a>
          <a
            href="#metrics"
            className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:bg-surface hover:text-fg sm:block"
          >
            Metrics
          </a>
          <a
            href="#faq"
            className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:bg-surface hover:text-fg sm:block"
          >
            FAQ
          </a>
          <a
            href="#checker"
            className="rounded-lg bg-fg px-3.5 py-2 font-medium text-canvas transition-opacity hover:opacity-90"
          >
            Run a test
          </a>
        </nav>
      </div>
    </header>
  );
}
