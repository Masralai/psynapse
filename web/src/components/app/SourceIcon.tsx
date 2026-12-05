import type { SourceType } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<SourceType, { label: string; short: string; cls: string }> = {
  pdf: { label: "PDF", short: "PDF", cls: "text-type-pdf border-type-pdf/30 bg-type-pdf/10" },
  web: { label: "Web", short: "WEB", cls: "text-type-web border-type-web/30 bg-type-web/10" },
  youtube: { label: "YouTube", short: "YT", cls: "text-type-youtube border-type-youtube/30 bg-type-youtube/10" },
  audio: { label: "Audio", short: "AUD", cls: "text-type-audio border-type-audio/30 bg-type-audio/10" },
  note: { label: "Note", short: "NOTE", cls: "text-type-note border-type-note/30 bg-type-note/10" },
};

export function SourceIcon({
  type,
  className,
  showLabel = false,
}: {
  type: SourceType;
  className?: string;
  showLabel?: boolean;
}) {
  const { short, cls } = CONFIG[type];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[4px] border px-1 py-0.5 font-mono text-[9px] leading-none tracking-wide",
        cls,
        className
      )}
      aria-hidden={!showLabel}
    >
      {short}
    </span>
  );
}

export function sourceTypeLabel(type: SourceType) {
  return CONFIG[type].label;
}
