import { cn } from "@/lib/utils";

interface SectionShellProps {
  id?: string;
  /** Mono eyebrow label. */
  label: string;
  /** First clause of the headline (white). */
  title: React.ReactNode;
  /** Dimmed continuation of the headline. */
  titleDim?: React.ReactNode;
  /** One sentence of supporting copy. */
  copy?: React.ReactNode;
  /** Centrepiece, fills >= 60vh. */
  children?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
  /** Extra classes for the header block. */
  headerClassName?: string;
}

/**
 * Standard section composition: mono eyebrow with a leading rule, two-tone
 * headline, one sentence of copy, then a rich centrepiece.
 *
 * Type scale is measured from the reference capture, not invented: the
 * two-tone heading renders at ~27px with the first clause white and the
 * continuation in --fg-tertiary. Body copy sits at 13-14px.
 */
export function SectionShell({
  id,
  label,
  title,
  titleDim,
  copy,
  children,
  align = "left",
  className,
  headerClassName,
}: SectionShellProps) {
  const centered = align === "center";
  return (
    <section
      id={id}
      className={cn(
        "relative scroll-mt-28 px-6 py-24 sm:py-28",
        centered && "text-center",
        className
      )}
    >
      <div className={cn("mx-auto max-w-6xl", headerClassName)}>
        <div
          className={cn(
            "mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary",
            centered && "justify-center"
          )}
        >
          <span className="h-px w-6 bg-hairline-strong" />
          {label}
        </div>
        <h2
          className={cn(
            "text-balance text-[27px] font-normal leading-[1.15] tracking-[0.004em]",
            centered ? "mx-auto max-w-2xl" : "max-w-2xl"
          )}
        >
          {title}
          {titleDim && <span className="text-fg-tertiary"> {titleDim}</span>}
        </h2>
        {copy && (
          <p
            className={cn(
              "mt-3 text-pretty text-[13px] leading-relaxed text-fg-secondary",
              centered ? "mx-auto max-w-lg" : "max-w-lg"
            )}
          >
            {copy}
          </p>
        )}
      </div>
      {children && <div className="mx-auto mt-12 max-w-6xl">{children}</div>}
    </section>
  );
}
