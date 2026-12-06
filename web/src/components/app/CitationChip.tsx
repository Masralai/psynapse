"use client";

import * as Popover from "@radix-ui/react-popover";
import type { Citation } from "@/lib/types";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { cn } from "@/lib/utils";

interface CitationChipProps {
  citation: Citation;
  index?: number;
  /** When false, renders a non-interactive marker. */
  interactive?: boolean;
  className?: string;
}

export function CitationChip({
  citation,
  interactive = true,
  className,
}: CitationChipProps) {
  const focusCitation = useWorkspaceStore((s) => s.focusCitation);
  const active = useWorkspaceStore((s) => s.activeCitationMarker === citation.marker);

  const chip = (
    <button
      type="button"
      onClick={() => {
        if (interactive) {
          focusCitation(citation.sourceId, citation.chunkId, citation.marker);
        }
      }}
      className={cn(
        "mx-0.5 inline-flex h-[18px] min-w-[18px] translate-y-[-1px] items-center justify-center rounded-[5px] border px-1 align-baseline font-mono text-[10px] leading-none tabular-nums transition-colors",
        active
          ? "border-coral/60 bg-coral/20 text-coral"
          : "border-hairline-strong bg-white/[0.04] text-fg-secondary hover:border-coral/50 hover:bg-coral/10 hover:text-coral",
        className
      )}
      aria-label={`Citation ${citation.marker}: ${citation.label}`}
      aria-pressed={active}
    >
      {citation.marker}
    </button>
  );

  if (!interactive) return chip;

  return (
    <Popover.Root>
      <Popover.Trigger asChild>{chip}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 w-[320px] rounded-[12px] border border-hairline-strong bg-popover/95 p-3 shadow-pop outline-none backdrop-blur-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="mb-2 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-foreground">
                {citation.label}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-fg-tertiary">
                Source passage · click to open evidence
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-coral/20 bg-coral/10 px-1.5 py-0.5 font-mono text-[10px] text-coral tabular-nums">
              {citation.marker}
            </span>
          </div>
          <p className="text-[12px] leading-[19px] text-fg-secondary">
            {citation.excerpt}
          </p>
          <Popover.Arrow className="fill-[var(--hairline-strong)]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
