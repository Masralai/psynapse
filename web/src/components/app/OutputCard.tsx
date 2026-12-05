"use client";

import {
  FileText,
  ListChecks,
  HelpCircle,
  Clock,
  AudioLines,
  type LucideIcon,
} from "lucide-react";
import type { Output, OutputKind } from "@/lib/types";
import { GlowCard } from "@/components/common/GlowCard";
import { cn } from "@/lib/utils";

const KIND: Record<
  OutputKind,
  { icon: LucideIcon; glow: "coral" | "blue" | "green" | "amber" | "violet"; verb: string }
> = {
  summary: { icon: FileText, glow: "coral", verb: "Summarise" },
  study: { icon: ListChecks, glow: "blue", verb: "Study guide" },
  faq: { icon: HelpCircle, glow: "green", verb: "FAQ" },
  timeline: { icon: Clock, glow: "amber", verb: "Timeline" },
  audio: { icon: AudioLines, glow: "violet", verb: "Audio" },
};

export function OutputCard({ output }: { output: Output }) {
  const { icon: Icon, glow } = KIND[output.kind];
  return (
    <GlowCard glow={glow} className="cursor-pointer p-3">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-md border border-hairline bg-background/50">
          <Icon className="size-3.5 text-fg-secondary" />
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
  const { icon: Icon, verb } = KIND[kind];
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-hairline px-2 py-0.5 text-[11px] text-fg-secondary">
      <Icon className={cn("size-3")} />
      {verb}
    </span>
  );
}
