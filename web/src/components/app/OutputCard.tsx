"use client";

import type { Output, OutputKind } from "@/lib/types";
import { GlowCard } from "@/components/common/GlowCard";

const KIND: Record<OutputKind, { label: string; glow: "coral" | "blue" | "green" | "amber" | "violet"; verb: string }> = {
  summary: { label: "SUM", glow: "coral", verb: "Summarise" },
  study: { label: "STU", glow: "blue", verb: "Study guide" },
  faq: { label: "FAQ", glow: "green", verb: "FAQ" },
  timeline: { label: "TLN", glow: "amber", verb: "Timeline" },
  audio: { label: "AUD", glow: "violet", verb: "Audio" },
};

export function OutputCard({ output }: { output: Output }) {
  const { label, glow } = KIND[output.kind];
  return (
    <GlowCard glow={glow} className="cursor-pointer p-3">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-md border border-hairline bg-background/50 font-mono text-[8px] tracking-[0.08em] text-fg-secondary">
          {label}
        </span>
        <span className="text-[13px] font-medium text-foreground">
          {output.title}
        </span>
        {output.durationSec && (
          <span className="ml-auto font-mono text-[10px] text-fg-tertiary tabular">
            {Math.floor(output.durationSec / 60)}:
            {String(output.durationSec % 60).padStart(2, "0")}
          </span>
        )}
      </div>
      <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-fg-tertiary">
        {output.preview}
      </p>
    </GlowCard>
  );
}

export function OutputKindChip({ kind }: { kind: OutputKind }) {
  const { label, verb } = KIND[kind];
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-0.5 text-[11px] text-fg-secondary">
      <span className="font-mono text-[9px] tracking-wide text-fg-tertiary">{label}</span>
      {verb}
    </span>
  );
}
