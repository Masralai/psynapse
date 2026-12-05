"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  short: string;
}

const NAV: NavItem[] = [
  { label: "Notebooks", href: "/notebooks", short: "NB" },
  { label: "Sources", href: "/sources", short: "SRC" },
  { label: "Ask & Search", href: "/search", short: "ASK" },
  { label: "Transformations", href: "/transformations", short: "TRN" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="flex h-full w-[72px] shrink-0 flex-col items-center border-r border-hairline bg-surface-raised/55 py-3 backdrop-blur-xl"
    >
      <Link
        href="/"
        aria-label="PSYNAPSE home"
        className="mb-4 flex items-center justify-center px-1 transition-opacity hover:opacity-90"
      >
        <Image
          src="/logo.png"
          alt="PSYNAPSE"
          width={28}
          height={30}
          priority
          className="h-7 w-auto"
        />
      </Link>

      <div className="flex flex-1 flex-col items-center gap-1">
        {NAV.map((item) => {
          const active =
            pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex w-12 flex-col items-center gap-1 rounded-md px-1 py-2 transition-colors",
                    active
                      ? "bg-white/[0.06] text-foreground"
                      : "text-fg-tertiary hover:bg-white/[0.03] hover:text-foreground"
                  )}
                >
                  {active && <span aria-hidden className="absolute -left-[1px] top-2 h-5 w-[2px] bg-foreground/60" />}
                  <span className="font-mono text-[9px] tracking-[0.08em]">{item.short}</span>
                  <span className="text-[9px] leading-none text-current/80">{item.label.split(" ")[0]}</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href="/settings"
            aria-label="Settings"
            aria-current={pathname?.startsWith("/settings") ? "page" : undefined}
            className={cn(
              "flex w-12 flex-col items-center gap-1 rounded-md px-1 py-2 transition-colors",
              pathname?.startsWith("/settings")
                ? "bg-white/[0.06] text-foreground"
                : "text-fg-tertiary hover:bg-white/[0.03] hover:text-foreground"
            )}
          >
            <span className="font-mono text-[9px] tracking-[0.08em]">SET</span>
            <span className="text-[9px] leading-none text-current/80">Settings</span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">Settings</TooltipContent>
      </Tooltip>
    </nav>
  );
}
