"use client";

import * as Popover from "@radix-ui/react-popover";
import { motion } from "framer-motion";
import type { Citation } from "@/lib/types";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { appMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SourceIcon } from "./SourceIcon";
import { mockSources } from "@/lib/mock/data";

interface CitationChipProps {
  citation: Citation;
  index?: number;
  /** When set, clicking focuses the source viewer instead of just popping. */
  interactiveSource?: boolean;
}

/**
 * Coral-tinted mono citation marker with a hover popover showing the source
 * passage, page and chunk ID. Click → jump to & highlight the passage.
 */
export function CitationChip({
  citation,
  index = 0,
  interactiveSource = true,
}: CitationChipProps) {
  const focusCitation = useWorkspaceStore((s) => s.focusCitation);
  const source = mockSources.find((s) => s.id === citation.sourceId);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...appMotion.ui, delay: index * 0.06 }}
          onClick={() => {
            if (interactiveSource) {
              focusCitation(citation.sourceId, citation.chunkId);
            }
          }}
          className={cn(
            "mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] border border-coral/40 bg-coral-tint px-1 align-baseline font-mono text-[11px] leading-none text-coral",
            "transition-colors hover:border-coral hover:bg-coral/20"
          )}
          aria-label={`Citation ${citation.marker}: ${citation.label}`}
        >
          {citation.marker}
        </motion.button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          className="z-50 w-80 rounded-lg border border-hairline-strong bg-popover p-3 shadow-pop outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="mb-2 flex items-center gap-1.5">
            {source && <SourceIcon type={source.type} className="size-3.5" />}
            <span className="truncate font-mono text-[11px] text-fg-secondary">
              {citation.label}
            </span>
            <span className="ml-auto shrink-0 rounded-full bg-coral-tint px-1.5 font-mono text-[10px] text-coral">
              {citation.chunkId}
            </span>
          </div>
          <p className="text-[13px] leading-relaxed text-fg-secondary">
            {citation.excerpt}
          </p>
          <Popover.Arrow className="fill-[var(--hairline-strong)]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
