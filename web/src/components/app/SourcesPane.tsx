"use client";

import { Plus, SidebarSimple } from "@phosphor-icons/react";
import type { Source } from "@/lib/types";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { SourceIcon } from "./SourceIcon";
import { cn } from "@/lib/utils";

interface SourcesPaneProps {
  sources: Source[];
  onClose?: () => void;
  onAddSource?: () => void;
  onToggleContext?: (sourceId: string, inContext: boolean) => void;
}

export function SourcesPane({ sources, onClose, onAddSource, onToggleContext }: SourcesPaneProps) {
  const activeId = useWorkspaceStore((s) => s.activeSourceId);
  const setActiveSource = useWorkspaceStore((s) => s.setActiveSource);

  const inContextCount = sources.filter((s) => s.inContext && s.status === "indexed").length;
  const indexedCount = sources.filter((s) => s.status === "indexed").length;

  return (
    <aside className="flex h-full w-full flex-col bg-[#040506]">
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
          Sources
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">
            ⌘U
          </span>
          {onClose && (
            <button
              onClick={onClose}
              className="grid size-7 place-items-center rounded-md text-fg-tertiary transition-colors hover:bg-white/[0.04] hover:text-foreground"
              aria-label="Collapse sources"
              title="Collapse sources"
            >
              <SidebarSimple className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div className="scrollbar-slim mt-1 flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {sources.map((s) => (
          <SourceRow
            key={s.id}
            source={s}
            active={s.id === activeId}
            onOpen={() => setActiveSource(s.id)}
            onToggleContext={onToggleContext}
          />
        ))}
        {sources.length === 0 && (
          <div className="px-2 py-8 text-center text-[12px] text-fg-tertiary">
            No sources yet.
          </div>
        )}
      </div>

      <div className="border-t border-hairline p-3">
        <div className="mb-2 flex items-center justify-between px-1 font-mono text-[10px] text-fg-tertiary">
          <span>{indexedCount}/{sources.length} ready</span>
          <span>{inContextCount} in context</span>
        </div>
        <div className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#2f3031] px-3 py-3 text-[13px] text-fg-tertiary">
          <Plus className="size-4" />
          Drop files or paste a link
        </div>
      </div>
    </aside>
  );
}

function SourceRow({
  source,
  active,
  onOpen,
  onToggleContext,
}: {
  source: Source;
  active: boolean;
  onOpen: () => void;
  onToggleContext?: (sourceId: string, inContext: boolean) => void;
}) {
  const included = source.inContext;
  const canToggle = source.status === "indexed" && !!onToggleContext;

  return (
    <div
      className={cn(
        "group flex items-center gap-2 rounded-[8px] px-2 py-2 transition-colors",
        active ? "bg-[#111214]" : "hover:bg-[#111214]/70"
      )}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (canToggle) onToggleContext(source.id, !included);
        }}
        disabled={!canToggle}
        aria-label={included ? `Remove ${source.title} from context` : `Add ${source.title} to context`}
        aria-pressed={included}
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-[4px] border transition-colors",
          included
            ? "border-transparent"
            : "border-[#363739] bg-transparent hover:border-hairline-strong",
          !canToggle && "cursor-default opacity-50"
        )}
        title={canToggle ? (included ? "In context" : "Not in context") : source.status}
      >
        <span
          className={cn(
            "size-1.5 rounded-[1px]",
            included ? statusDotColor(source) : "bg-[#6a6b6c]"
          )}
        />
      </button>

      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        <SourceIcon type={source.type} className="size-3.5 opacity-70" />
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-[13px]",
            included ? "text-[#e6e6e6]" : "text-[#6a6b6c]",
            active && "text-foreground"
          )}
        >
          {source.title}
        </span>
        {source.status === "processing" && (
          <span className="shrink-0 font-mono text-[10px] text-[var(--warn)]">
            {source.progress ?? "…"}%
          </span>
        )}
        {source.status === "queued" && (
          <span className="shrink-0 font-mono text-[10px] text-fg-tertiary">queued</span>
        )}
        {source.status === "failed" && (
          <span className="shrink-0 font-mono text-[10px] text-destructive">failed</span>
        )}
      </button>
    </div>
  );
}

function statusDotColor(source: Source): string {
  if (source.status === "processing") return "bg-[var(--warn)]";
  if (source.status === "failed") return "bg-destructive";
  if (source.status === "queued") return "bg-[#6a6b6c]";
  switch (source.type) {
    case "pdf":
    case "web":
      return "bg-[#63a1ff]";
    case "note":
      return "bg-[#59d499]";
    case "audio":
    case "youtube":
      return "bg-[#ff6363]";
    default:
      return "bg-[#63a1ff]";
  }
}
