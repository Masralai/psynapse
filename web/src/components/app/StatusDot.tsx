import type { SourceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const DOT: Record<SourceStatus, { cls: string; label: string }> = {
  indexed: { cls: "bg-[var(--ok)]", label: "Indexed" },
  processing: { cls: "bg-[var(--warn)] animate-pulse", label: "Processing" },
  queued: { cls: "bg-fg-tertiary", label: "Queued" },
  failed: { cls: "bg-destructive", label: "Failed" },
};

export function StatusDot({
  status,
  withLabel = false,
  className,
}: {
  status: SourceStatus;
  withLabel?: boolean;
  className?: string;
}) {
  const { cls, label } = DOT[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className={cn("size-1.5 rounded-full", cls)} aria-hidden />
      {withLabel ? (
        <span className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
