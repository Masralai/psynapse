"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileText,
  Search,
  Wand2,
  Settings,
  type LucideIcon,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { label: "Notebooks", href: "/notebooks", icon: BookOpen },
  { label: "Sources", href: "/sources", icon: FileText },
  { label: "Ask & Search", href: "/search", icon: Search },
  { label: "Transformations", href: "/transformations", icon: Wand2 },
];

/**
 * The persistent icon rail for the app shell. Active state is neutral
 * (a raised pill); coral stays reserved for the brand mark and citations.
 */
export function AppSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="flex h-full w-14 shrink-0 flex-col items-center border-r border-hairline bg-surface-raised/40 py-3 backdrop-blur"
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href="/"
            aria-label="PSYNAPSE home"
            className="mb-3 grid size-8 place-items-center rounded-md bg-coral/15 text-[12px] font-bold text-coral transition-colors hover:bg-coral/25"
          >
            P
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">PSYNAPSE</TooltipContent>
      </Tooltip>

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
                    "relative grid size-9 place-items-center rounded-md transition-colors",
                    active
                      ? "bg-white/[0.06] text-foreground"
                      : "text-fg-tertiary hover:bg-white/[0.03] hover:text-foreground"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="absolute -left-[9px] h-5 w-[2px] rounded-full bg-foreground/60"
                    />
                  )}
                  <item.icon className="size-4" />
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
              "grid size-9 place-items-center rounded-md transition-colors",
              pathname?.startsWith("/settings")
                ? "bg-white/[0.06] text-foreground"
                : "text-fg-tertiary hover:bg-white/[0.03] hover:text-foreground"
            )}
          >
            <Settings className="size-4" />
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">Settings</TooltipContent>
      </Tooltip>
    </nav>
  );
}
