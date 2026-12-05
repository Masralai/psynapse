"use client";

import Link from "next/link";
import { Kbd } from "@/components/ui/kbd";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { cn } from "@/lib/utils";

interface AppTopBarProps {
  notebookName?: string;
  onOpenPalette: () => void;
}

export function AppTopBar({ notebookName, onOpenPalette }: AppTopBarProps) {
  const leftCollapsed = useWorkspaceStore((s) => s.leftCollapsed);
  const toggleLeft = useWorkspaceStore((s) => s.toggleLeft);

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline bg-surface-raised/55 px-3 backdrop-blur-xl">
      <Link
        href="/notebooks"
        className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] text-fg-tertiary transition-colors hover:bg-white/5 hover:text-foreground"
      >
        <span aria-hidden="true" className="font-mono text-[11px]">←</span>
        <span className="hidden sm:inline">Notebooks</span>
      </Link>

      <button
        onClick={toggleLeft}
        aria-pressed={!leftCollapsed}
        aria-label="Toggle sources panel"
        className={cn(
          "ml-1 hidden rounded-md px-2 py-1.5 text-[12px] transition-colors md:inline-flex",
          leftCollapsed
            ? "text-fg-tertiary hover:text-foreground"
            : "bg-white/[0.06] text-foreground"
        )}
      >
        Sources
      </button>

      {notebookName && (
        <div className="ml-1 flex min-w-0 items-center gap-2 text-[13px] text-fg-secondary">
          <span className="text-fg-tertiary">/</span>
          <span className="truncate font-medium text-foreground">{notebookName}</span>
        </div>
      )}

      <button
        onClick={onOpenPalette}
        className="ml-auto flex items-center gap-2 rounded-md border border-hairline bg-background/60 px-2.5 py-1.5 text-[12px] text-fg-tertiary transition-colors hover:text-foreground"
      >
        <span className="font-mono text-[10px] text-fg-tertiary">⌘</span>
        <span className="hidden sm:inline">Search &amp; actions</span>
        <Kbd>⌘K</Kbd>
      </button>
    </header>
  );
}
