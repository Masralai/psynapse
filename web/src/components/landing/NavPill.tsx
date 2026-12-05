"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Docs", href: "#docs" },
  { label: "Features", href: "#features" },
  { label: "Self-host", href: "#self-host" },
  { label: "GitHub", href: "https://github.com/masralai/psynapse" },
];

/**
 * Floating glass nav pill, matched to the reference (page 1): ~72% of page
 * width, 56px tall, 20px radius, 1px hairline, sits 18px from the top.
 *
 * It never collides with content: the hero reserves top padding and sections
 * carry `scroll-mt` so anchors land below the pill.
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
    <nav className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-[18px]">
      <div
        className={cn(
          "pointer-events-auto flex h-14 w-full max-w-[1036px] items-center gap-1 rounded-[20px] border px-2 transition-colors duration-300",
          scrolled
            ? "border-hairline bg-void/90 backdrop-blur-xl"
            : "border-hairline bg-void/80 backdrop-blur-lg"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium text-foreground"
        >
          <Image
            src="/logo.png"
            alt=""
            width={20}
            height={21}
            aria-hidden="true"
            className="h-5 w-auto"
          />
          PSYNAPSE
        </Link>

        <div className="mx-auto hidden items-center md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-[13px] text-ash transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <Link
          href="/notebooks"
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-mist px-3 text-[13px] font-medium text-iron transition-colors hover:bg-white md:ml-0"
        >
          Open app
        </Link>
      </div>
    </nav>
  );
}
