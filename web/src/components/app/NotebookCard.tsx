"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Archive, ArchiveRestore, MoreHorizontal, Trash2 } from "lucide-react";
import type { Notebook } from "@/lib/types";
import { GlowCard } from "@/components/common/GlowCard";
import { StatusDot } from "./StatusDot";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface NotebookCardProps {
  notebook: Notebook;
  onArchiveToggle: (notebook: Notebook) => void;
  onDelete: (notebook: Notebook) => void;
}

/**
 * Notebook tile for the library grid. The whole card is a link; the menu is a
 * sibling hit target so it never triggers navigation.
 */
export function NotebookCard({
  notebook,
  onArchiveToggle,
  onDelete,
}: NotebookCardProps) {
  return (
    <GlowCard className="p-0">
      <div className="relative">
        <Link
          href={`/notebook/${encodeURIComponent(notebook.id)}`}
          className="block p-4"
        >
          <div className="flex items-start gap-2.5">
            <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-md border border-hairline bg-background/50 font-mono text-[10px] text-fg-tertiary">
              NB
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-[13px] font-medium text-foreground">
                  {notebook.name}
                </h3>
                {notebook.archived && (
                  <span className="shrink-0 rounded-full border border-hairline px-1.5 font-mono text-[9px] uppercase tracking-wide text-fg-tertiary">
                    Archived
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-2 min-h-[2.4em] text-[12px] leading-relaxed text-fg-tertiary">
                {notebook.description || "No description."}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 border-t border-hairline pt-3 font-mono text-[10px] text-fg-tertiary">
            <span>{notebook.sourceCount} sources</span>
            <span className="text-fg-tertiary/50">·</span>
            <span>{notebook.noteCount} notes</span>
            <span className="ml-auto flex items-center gap-1.5">
              <StatusDot status={notebook.archived ? "queued" : "indexed"} />
              {formatDistanceToNow(new Date(notebook.updated), {
                addSuffix: true,
              })}
            </span>
          </div>
        </Link>

        <NotebookMenu
          notebook={notebook}
          onArchiveToggle={onArchiveToggle}
          onDelete={onDelete}
          className="absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
        />
      </div>
    </GlowCard>
  );
}

export function NotebookMenu({
  notebook,
  onArchiveToggle,
  onDelete,
  className,
}: {
  notebook: Notebook;
  onArchiveToggle: (notebook: Notebook) => void;
  onDelete: (notebook: Notebook) => void;
  className?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={`Actions for ${notebook.name}`}
          className={cn(
            "grid size-7 place-items-center rounded-md text-fg-tertiary transition-colors hover:bg-white/[0.06] hover:text-foreground",
            className
          )}
        >
          <MoreHorizontal className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onArchiveToggle(notebook)}>
          {notebook.archived ? (
            <>
              <ArchiveRestore className="size-4" /> Unarchive
            </>
          ) : (
            <>
              <Archive className="size-4" /> Archive
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => onDelete(notebook)}
        >
          <Trash2 className="size-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Dense row variant of the notebook tile for the list view. */
export function NotebookRow({
  notebook,
  onArchiveToggle,
  onDelete,
}: NotebookCardProps) {
  return (
    <div className="group flex items-center gap-3 rounded-card border border-hairline bg-card/60 px-3 py-2.5 transition-colors hover:border-hairline-strong">
      <span className="grid size-6 shrink-0 place-items-center rounded-md border border-hairline bg-background/50 font-mono text-[10px] text-fg-tertiary">
        NB
      </span>
      <Link
        href={`/notebook/${encodeURIComponent(notebook.id)}`}
        className="min-w-0 flex-1"
      >
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">
            {notebook.name}
          </span>
          {notebook.archived && (
            <span className="shrink-0 rounded-full border border-hairline px-1.5 font-mono text-[9px] uppercase tracking-wide text-fg-tertiary">
              Archived
            </span>
          )}
        </div>
        <p className="truncate text-[12px] text-fg-tertiary">
          {notebook.description || "No description."}
        </p>
      </Link>
      <div className="hidden shrink-0 items-center gap-3 font-mono text-[10px] text-fg-tertiary sm:flex">
        <span>{notebook.sourceCount} src</span>
        <span>{notebook.noteCount} notes</span>
        <span className="w-24 text-right">
          {formatDistanceToNow(new Date(notebook.updated), { addSuffix: true })}
        </span>
      </div>
      <NotebookMenu
        notebook={notebook}
        onArchiveToggle={onArchiveToggle}
        onDelete={onDelete}
        className="shrink-0"
      />
    </div>
  );
}
