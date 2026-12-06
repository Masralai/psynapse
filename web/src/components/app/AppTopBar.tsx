"use client";

import Link from "next/link";
import { CaretRight, MagnifyingGlass, SidebarSimple } from "@phosphor-icons/react";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { cn } from "@/lib/utils";

interface AppTopBarProps {
  notebookName?: string;
  inContextCount?: number;
  totalSources?: number;
  onOpenPalette: () => void;
}

export function AppTopBar({ notebookName, inContextCount, totalSources, onOpenPalette }: AppTopBarProps) {
  const leftCollapsed = useWorkspaceStore((s) => s.leftCollapsed);
  const rightCollapsed = useWorkspaceStore((s) => s.rightCollapsed);
  const toggleLeft = useWorkspaceStore((s) => s.toggleLeft);
  const toggleRight = useWorkspaceStore((s) => s.toggleRight);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-hairline bg-[#040506] px-4">
      <div className="flex min-w-0 items-center gap-2">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14px]">
          <Link
            href="/notebooks"
            className="shrink-0 text-fg-tertiary transition-colors hover:text-foreground"
          >
            Notebooks
          </Link>
          {notebookName && (
            <>
              <span className="text-[#2f3031]">/</span>
              <span className="truncate font-medium text-foreground">{notebookName}</span>
            </>
          )}
        </nav>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {typeof inContextCount === "number" && typeof totalSources === "number" && (
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary md:inline">
            {inContextCount} of {totalSources} in context
          </span>
        )}

        <button
          onClick={onOpenPalette}
          className="hidden h-8 items-center gap-2 rounded-[8px] border border-[#2f3031] bg-transparent px-3 text-[12px] text-fg-tertiary transition-colors hover:border-hairline-strong hover:text-fg-secondary sm:flex"
          aria-label="Open command palette"
        >
          <MagnifyingGlass className="size-3.5" />
          <span>Command</span>
          <kbd className="ml-1 rounded border border-[#2f3031] bg-[#111214] px-1.5 py-0.5 font-mono text-[10px] text-fg-tertiary">⌘K</kbd>
        </button>

        <button
          onClick={toggleLeft}
          aria-pressed={!leftCollapsed}
          aria-label={leftCollapsed ? "Show sources panel" : "Hide sources panel"}
          className={cn(
            "grid size-8 place-items-center rounded-[8px] text-fg-tertiary transition-colors hover:bg-white/[0.05] hover:text-foreground",
            !leftCollapsed && "text-foreground"
          )}
          title="Sources panel"
        >
          <SidebarSimple className="size-4" />
        </button>

        <button
          onClick={toggleRight}
          aria-pressed={!rightCollapsed}
          aria-label={rightCollapsed ? "Show studio panel" : "Hide studio panel"}
          className={cn(
            "grid size-8 place-items-center rounded-[8px] text-fg-tertiary transition-colors hover:bg-white/[0.05] hover:text-foreground",
            !rightCollapsed && "text-foreground"
          )}
          title="Studio panel"
        >
          <SidebarSimple className="size-4 -scale-x-100" />
        </button>
      </div>
    </header>
  );
}
