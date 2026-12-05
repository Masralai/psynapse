import type { SourceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS: Record<SourceStatus, { mark: string; cls: string; label: string }> = {
  indexed: { mark: "[ok]", cls: "text-[var(--ok)]", label: "Indexed" },
  processing: { mark: "[..]", cls: "text-[var(--warn)]", label: "Processing" },
  queued: { mark: "[--]", cls: "text-fg-tertiary", label: "Queued" },
  failed: { mark: "[!!]", cls: "text-destructive", label: "Failed" },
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
  const { mark, cls, label } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide", cls, className)}>
      <span aria-hidden="true">{mark}</span>
      {withLabel ? <span className="text-fg-tertiary">{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
}
