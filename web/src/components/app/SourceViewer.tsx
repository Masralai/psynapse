"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X, FileText } from "lucide-react";
import type { Source } from "@/lib/types";
import { useChunks } from "@/lib/hooks/use-workspace";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { SourceIcon } from "./SourceIcon";
import { StatusDot } from "./StatusDot";
import { appMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SourceViewerProps {
  source: Source;
}

/**
 * The preview drawer for a selected source. When a citation is clicked, the
 * matching chunk scrolls into view and flashes coral → resting tint.
 */
export function SourceViewer({ source }: SourceViewerProps) {
  const { data: chunks } = useChunks(source.id);
  const activeChunkId = useWorkspaceStore((s) => s.activeChunkId);
  const highlightNonce = useWorkspaceStore((s) => s.highlightNonce);
  const setActiveSource = useWorkspaceStore((s) => s.setActiveSource);
  const chunkRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!activeChunkId) return;
    const el = chunkRefs.current[activeChunkId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeChunkId, highlightNonce, chunks]);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={appMotion.panel}
      className="flex h-full w-full flex-col border-l border-hairline bg-surface-raised/30"
    >
      <div className="flex items-start gap-2 border-b border-hairline p-3">
        <SourceIcon type={source.type} className="mt-0.5 size-4" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium text-foreground">
            {source.title}
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-fg-tertiary">
            <StatusDot status={source.status} withLabel />
            {source.origin && <span className="truncate">{source.origin}</span>}
          </div>
        </div>
        <button
          onClick={() => setActiveSource(null)}
          className="rounded p-1 text-fg-tertiary hover:text-foreground"
          aria-label="Close preview"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="scrollbar-slim flex-1 space-y-3 overflow-y-auto p-3">
        {chunks?.length ? (
          chunks.map((chunk) => {
            const highlighted = chunk.id === activeChunkId;
            return (
              <div
                key={chunk.id}
                ref={(el) => {
                  chunkRefs.current[chunk.id] = el;
                }}
                className={cn(
                  "rounded-lg border p-3 transition-colors duration-500",
                  highlighted
                    ? "border-coral/50 bg-coral-tint"
                    : "border-hairline bg-background/40"
                )}
                // re-key to restart the flash animation on repeat clicks
                data-flash={highlighted ? highlightNonce : undefined}
              >
                <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] text-fg-tertiary">
                  <FileText className="size-3" />
                  {chunk.ref}
                  {highlighted && (
                    <span className="ml-auto rounded-full bg-coral/20 px-1.5 py-0.5 text-coral">
                      cited
                    </span>
                  )}
                </div>
                <p
                  className={cn(
                    "text-[13px] leading-relaxed",
                    highlighted ? "text-foreground" : "text-fg-secondary"
                  )}
                >
                  {chunk.text}
                </p>
              </div>
            );
          })
        ) : (
          <div className="py-10 text-center text-[12px] text-fg-tertiary">
            {source.status === "processing"
              ? "Indexing… chunks will appear when ready."
              : "No indexed passages yet."}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
