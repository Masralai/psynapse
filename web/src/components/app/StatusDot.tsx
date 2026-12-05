import type { SourceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

const STATUS: Record<
  SourceStatus,
  { mark: string; cls: string; label: string; checked?: boolean }
> = {
  indexed: { mark: "[x]", cls: "text-[var(--ok)]", label: "Indexed", checked: true },
  processing: { mark: "[..]", cls: "text-[var(--warn)]", label: "Processing" },
  queued: { mark: "[ ]", cls: "text-fg-tertiary", label: "Queued" },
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
  const { mark, cls, label, checked } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide",
        cls,
        className
      )}
    >
      {checked ? (
        <Checkbox
          checked
          disabled
          aria-hidden="true"
          tabIndex={-1}
          className="size-3 rounded-[3px] border-[var(--ok)]/60 data-[state=checked]:border-[var(--ok)] data-[state=checked]:bg-[var(--ok)]/15 data-[state=checked]:text-[var(--ok)] dark:data-[state=checked]:bg-[var(--ok)]/15 disabled:opacity-100"
        />
      ) : (
        <span aria-hidden="true">{mark}</span>
      )}
      {withLabel ? <span className="text-fg-tertiary">{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
}
