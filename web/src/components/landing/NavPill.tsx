"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Docs", href: "/docs" },
  { label: "Features", href: "/#features" },
  { label: "Self-host", href: "/#self-host" },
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
  const pathname = usePathname();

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
          "pointer-events-auto flex h-14 w-full max-w-[1036px] items-center gap-1 rounded-[12px] border px-2 backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-300",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_36px_rgba(0,0,0,0.30)]",
          scrolled
            ? "border-white/[0.12] bg-background/40"
            : "border-white/[0.08] bg-background/20"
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
          {LINKS.map((l) => {
            const active =
              l.href === "/docs"
                ? pathname === "/docs" || pathname.startsWith("/docs/")
                : false;
            return (
              <Link
                key={l.label}
                href={l.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[13px] transition-colors hover:text-foreground",
                  active ? "text-foreground" : "text-ash"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <Link
          href="/notebooks"
          className="ml-auto mr-2 inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-mist px-3 text-[13px] font-medium text-iron transition-colors hover:bg-white md:ml-0"
        >
          Open app
        </Link>
      </div>
    </nav>
  );
}
