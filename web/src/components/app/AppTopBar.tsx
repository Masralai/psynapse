"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Settings, Command } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { cn } from "@/lib/utils";
import { appMotion } from "@/lib/motion";

interface AppTopBarProps {
  notebookName?: string;
  onOpenPalette: () => void;
}

export function AppTopBar({ notebookName, onOpenPalette }: AppTopBarProps) {
  const leftCollapsed = useWorkspaceStore((s) => s.leftCollapsed);
  const toggleLeft = useWorkspaceStore((s) => s.toggleLeft);
  const pathname = usePathname();

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline bg-surface-raised/40 px-3 backdrop-blur">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] font-semibold tracking-tight hover:bg-white/5"
      >
        <span className="grid size-5 place-items-center rounded bg-coral/15 text-[10px] font-bold text-coral">
          P
        </span>
        <span className="hidden sm:inline">PSYNAPSE</span>
      </Link>

      <button
        onClick={toggleLeft}
        aria-pressed={!leftCollapsed}
        aria-label="Toggle sources panel"
        className={cn(
          "ml-2 hidden rounded-md px-2 py-1.5 text-[12px] transition-colors md:inline-flex",
          leftCollapsed
            ? "text-fg-tertiary hover:text-foreground"
            : "bg-white/[0.06] text-foreground"
        )}
      >
        Sources
      </button>

      {notebookName && (
        <div className="ml-2 flex items-center gap-2 text-[13px] text-fg-secondary">
          <span className="text-fg-tertiary">/</span>
          <span className="truncate font-medium text-foreground">{notebookName}</span>
        </div>
      )}

      <button
        onClick={onOpenPalette}
        className="ml-auto hidden items-center gap-2 rounded-md border border-hairline bg-background/60 px-2.5 py-1.5 text-[12px] text-fg-tertiary transition-colors hover:text-foreground sm:flex"
      >
        <Command className="size-3.5" />
        Search & actions
        <Kbd>⌘K</Kbd>
      </button>

      <Link
        href={pathname?.startsWith("/settings") ? "/notebook/demo" : "/settings"}
        aria-label="Settings"
        className="grid size-8 place-items-center rounded-md text-fg-secondary transition-colors hover:bg-white/5 hover:text-foreground"
      >
        <Settings className="size-4" />
      </Link>
    </header>
  );
}

export function AppTopBarMount() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={appMotion.ui}
    />
  );
}
