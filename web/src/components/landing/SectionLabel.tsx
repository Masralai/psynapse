import { cn } from "@/lib/utils";

/** Small mono eyebrow label used above every section headline. */
export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-tertiary",
        className
      )}
    >
      <span className="h-px w-6 bg-hairline-strong" />
      {children}
    </div>
  );
}
