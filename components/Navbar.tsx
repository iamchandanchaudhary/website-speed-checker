import Link from "next/link";

import { GaugeIcon } from "./icons";
import Image from "next/image";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="https://2digitinnovations.com/" className="flex items-center">
          <span className="flex items-center justify-center">
            <Image
              src={"/2digitinnovations_logo.png"}
              width={130}
              height={100}
              alt="2digit-logo"
            />
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="https://2digitinnovations.com/free-tools"
            target="main"
            className="rounded-lg bg-fg px-3.5 py-2 font-medium text-canvas transition-opacity hover:opacity-90"
          >
            Explore all Tools
          </Link>
        </nav>
      </div>
    </header>
  );
}
