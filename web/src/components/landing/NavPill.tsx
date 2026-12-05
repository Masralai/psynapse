"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Github } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Docs", href: "#docs" },
  { label: "Features", href: "#features" },
  { label: "Self-host", href: "#self-host" },
];

/**
 * Floating, translucent nav pill. Condenses + gains blur/border after the hero.
 */
export function NavPill() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4">
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-1 rounded-full border px-2 py-1.5 transition-all duration-300",
          scrolled
            ? "border-hairline-strong bg-background/80 shadow-pop backdrop-blur-xl"
            : "border-hairline bg-surface-raised/40 backdrop-blur-md"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold tracking-tight"
        >
          PSYNAPSE
        </Link>

        <div className="mx-1 hidden items-center md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-[13px] text-fg-secondary transition-colors hover:bg-white/5 hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="ml-1 flex items-center gap-1.5">
          <a
            href="https://github.com/masralai/psynapse"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-[13px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <Github className="size-3.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <Link
            href="/notebook/demo"
            className="hidden rounded-full border border-hairline-strong px-3 py-1.5 text-[13px] text-fg-secondary transition-colors hover:bg-white/5 hover:text-foreground sm:inline-flex"
          >
            Get started
          </Link>
        </div>
      </div>
    </nav>
  );
}
