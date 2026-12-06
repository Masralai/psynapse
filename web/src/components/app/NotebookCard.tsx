"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import type { Notebook } from "@/lib/types";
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

const COVERS = [
  {
    bg: "#02193b",
    art: (
      <svg width="100%" height="100%" viewBox="0 0 320 118" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#143ca3">
          <path d="M-10 100L120 10 250 100 330 30" />
          <path d="M-10 118L120 28 250 118" />
        </g>
        <path d="M120 10L250 100 330 30V0H120z" fill="#63a1ff" opacity=".35" />
      </svg>
    ),
  },
  {
    bg: "#452324",
    art: (
      <svg width="100%" height="100%" viewBox="0 0 320 118" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <rect x="200" y="-30" width="90" height="90" transform="rotate(45 245 15)" fill="#ff6363" />
        <rect x="40" y="60" width="50" height="50" transform="rotate(45 65 85)" fill="none" stroke="#ff6363" />
      </svg>
    ),
  },
  {
    bg: "#07080a",
    art: (
      <svg width="100%" height="100%" viewBox="0 0 320 118" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <g stroke="#454647" fill="none">
          <circle cx="160" cy="59" r="20" />
          <circle cx="160" cy="59" r="40" />
          <circle cx="160" cy="59" r="60" />
        </g>
        <circle cx="160" cy="59" r="4" fill="#59d499" />
      </svg>
    ),
  },
  {
    bg: "#111214",
    art: (
      <svg width="100%" height="100%" viewBox="0 0 320 118" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <g stroke="#56c2ff" opacity=".7">
          <path d="M0 30H320M0 59H320M0 88H320" />
        </g>
        <rect x="60" y="20" width="120" height="78" fill="#040506" stroke="#2f3031" />
      </svg>
    ),
  },
  {
    bg: "#1a1a10",
    art: (
      <svg width="100%" height="100%" viewBox="0 0 320 118" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <g stroke="#ffc531" opacity=".35" fill="none">
          <path d="M0 90 L40 70 L80 78 L120 40 L160 55 L200 20 L240 38 L280 15 L320 25" />
        </g>
        <g fill="#ffc531" opacity=".55">
          <circle cx="120" cy="40" r="3" /><circle cx="200" cy="20" r="3" /><circle cx="280" cy="15" r="3" />
        </g>
      </svg>
    ),
  },
];

function coverFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return COVERS[Math.abs(hash) % COVERS.length];
}

export function NotebookCard({
  notebook,
  onArchiveToggle,
  onDelete,
}: NotebookCardProps) {
  const cover = coverFor(notebook.id);
  return (
    <div className="group relative flex h-[236px] flex-col overflow-hidden rounded-[16px] border border-hairline bg-[#07080a] transition-colors hover:border-hairline-strong">
      <Link
        href={`/notebook/${encodeURIComponent(notebook.id)}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="relative h-[118px] shrink-0 border-b border-hairline" style={{ background: cover.bg }}>
          {cover.art}
          {notebook.archived && (
            <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-[#e6e6e6] backdrop-blur">
              Archived
            </span>
          )}
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-1 px-4 py-3.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
            {notebook.sourceCount} {notebook.sourceCount === 1 ? "source" : "sources"}
          </span>
          <h3 className="truncate text-[16px] font-medium leading-6 text-foreground">
            {notebook.name}
          </h3>
          <span className="truncate text-[13px] text-fg-tertiary">
            {notebook.description || `Edited ${formatDistanceToNow(new Date(notebook.updated), { addSuffix: true })}`}
          </span>
        </div>
      </Link>

      <NotebookMenu
        notebook={notebook}
        onArchiveToggle={onArchiveToggle}
        onDelete={onDelete}
        className="absolute right-3 top-[130px] opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      />
    </div>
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
            "grid size-7 place-items-center rounded-md font-mono text-[12px] text-fg-tertiary transition-colors hover:bg-white/[0.06] hover:text-foreground",
            className
          )}
        >
          ···
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onArchiveToggle(notebook)}>
          {notebook.archived ? "Unarchive" : "Archive"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => onDelete(notebook)}
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NotebookRow({
  notebook,
  onArchiveToggle,
  onDelete,
}: NotebookCardProps) {
  const cover = coverFor(notebook.id);
  return (
    <div className="group flex items-center gap-3 rounded-[10px] border border-transparent px-2 py-2.5 transition-colors hover:border-hairline hover:bg-white/[0.02]">
      <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-[6px] border border-hairline" style={{ background: cover.bg }}>
        <div className="absolute inset-0 origin-top-left scale-[0.18]">{cover.art}</div>
      </div>
      <Link
        href={`/notebook/${encodeURIComponent(notebook.id)}`}
        className="min-w-0 flex-1"
      >
        <div className="flex items-center gap-2">
          <span className="truncate text-[14px] font-medium text-foreground">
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
      <div className="hidden shrink-0 items-center gap-4 font-mono text-[10px] text-fg-tertiary sm:flex">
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
        className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      />
    </div>
  );
}
