"use client";

import { ArrowSquareOut, CaretLeft, CaretRight, FileMagnifyingGlass } from "@phosphor-icons/react";
import type { Citation, Source } from "@/lib/types";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { SourceIcon } from "./SourceIcon";
import { cn } from "@/lib/utils";

interface EvidencePanelProps {
  citations: Citation[];
  sources: Source[];
  onOpenSource?: (sourceId: string) => void;
}

export function EvidencePanel({ citations, sources, onOpenSource }: EvidencePanelProps) {
  const activeMarker = useWorkspaceStore((s) => s.activeCitationMarker);
  const focusCitation = useWorkspaceStore((s) => s.focusCitation);

  const active =
    (activeMarker != null ? citations.find((c) => c.marker === activeMarker) : null) ??
    citations[0] ??
    null;

  const index = active ? citations.findIndex((c) => c.marker === active.marker && c.chunkId === active.chunkId) : -1;
  const total = citations.length;

  const go = (dir: -1 | 1) => {
    if (!active || total === 0) return;
    const next = citations[(index + dir + total) % total];
    focusCitation(next.sourceId, next.chunkId, next.marker);
  };

  if (!active) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-3 grid size-10 place-items-center rounded-[10px] border border-hairline bg-surface-raised/50 text-fg-tertiary">
          <FileMagnifyingGlass className="size-5" />
        </div>
        <p className="text-[13px] font-medium text-fg-secondary">No evidence selected</p>
        <p className="mt-1 max-w-[240px] text-[12px] leading-5 text-fg-tertiary">
          Click a citation in an answer to preview the exact passage it came from.
        </p>
      </div>
    );
  }

  const source = sources.find((s) => s.id === active.sourceId);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-hairline px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {source && <SourceIcon type={source.type} className="size-3.5" />}
              <p className="truncate text-[13px] font-medium text-foreground">{active.label}</p>
            </div>
            <p className="mt-1 font-mono text-[10px] text-fg-tertiary">
              Cited in answer
              {total > 1 ? ` · ${index + 1} of ${total}` : ""}
            </p>
          </div>
          {total > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => go(-1)}
                className="grid size-7 place-items-center rounded-md text-fg-tertiary transition-colors hover:bg-white/[0.05] hover:text-foreground"
                aria-label="Previous citation"
              >
                <CaretLeft className="size-4" />
              </button>
              <button
                onClick={() => go(1)}
                className="grid size-7 place-items-center rounded-md text-fg-tertiary transition-colors hover:bg-white/[0.05] hover:text-foreground"
                aria-label="Next citation"
              >
                <CaretRight className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="rounded-[12px] border border-hairline bg-surface-raised/25 p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-coral/30 bg-coral/10 px-1.5 font-mono text-[10px] text-coral tabular-nums">
              {active.marker}
            </span>
            <span className="font-mono text-[10px] text-fg-tertiary">Passage</span>
          </div>
          <p className="text-[13px] leading-[22px] text-fg-secondary">
            {renderExcerpt(active.excerpt)}
          </p>
        </div>

        {source && (
          <div className="mt-4 rounded-[10px] border border-hairline bg-background/30 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] text-fg-tertiary">Source</p>
                <p className="mt-0.5 truncate text-[12px] text-fg-secondary">{source.title}</p>
              </div>
              <button
                onClick={() => onOpenSource?.(source.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-fg-secondary transition-colors hover:bg-white/[0.05] hover:text-foreground"
              >
                <ArrowSquareOut className="size-3.5" />
                Open source
              </button>
            </div>
          </div>
        )}

        {total > 1 && (
          <div className="mt-5">
            <p className="mb-2 text-[11px] font-medium text-fg-tertiary">All citations</p>
            <div className="space-y-1">
              {citations.map((c) => {
                const isActive = c.marker === active.marker && c.chunkId === active.chunkId;
                return (
                  <button
                    key={`${c.marker}-${c.chunkId}`}
                    onClick={() => focusCitation(c.sourceId, c.chunkId, c.marker)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-[8px] px-2 py-2 text-left transition-colors",
                      isActive ? "bg-white/[0.06] text-foreground" : "hover:bg-white/[0.03] text-fg-secondary"
                    )}
                  >
                    <span className={cn(
                      "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border px-1 font-mono text-[10px] tabular-nums",
                      isActive ? "border-coral/30 bg-coral/10 text-coral" : "border-hairline text-fg-tertiary"
                    )}>
                      {c.marker}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12px]">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function renderExcerpt(text: string) {
  // The mock/real excerpts may include <mark> tags as plain text or already be plain.
  // Render safely: split on <mark>...</mark>.
  const parts = text.split(/(<mark>.*?<\/mark>)/g).filter(Boolean);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    const m = part.match(/^<mark>(.*?)<\/mark>$/);
    if (m) {
      return (
        <mark key={i} className="rounded-[3px] bg-coral/20 px-0.5 text-foreground">
          {m[1]}
        </mark>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
