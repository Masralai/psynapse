"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const REPO_URL = "https://github.com/masralai/psynapse";

const NAV_LINKS = [
  { label: "Tour", hash: "tour" },
  { label: "Privacy", hash: "privacy" },
  { label: "Self-host", hash: "host" },
];

const LINK_CLASS =
  "text-[14px] text-mute transition-colors duration-150 hover:text-paper";

export function NavPill() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const hashHref = (hash: string) => (onHome ? `#${hash}` : `/#${hash}`);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-room/75 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-[22px] sm:px-7"
      >
        <Link
          href="/"
          className="text-[19px] font-extrabold leading-none text-paper transition-colors duration-150 hover:text-impulse"
        >
          psynapse
        </Link>

        <div className="flex items-center gap-[22px]">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={hashHref(link.hash)}
              className={`${LINK_CLASS} hidden md:inline-block`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={LINK_CLASS}
          >
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
