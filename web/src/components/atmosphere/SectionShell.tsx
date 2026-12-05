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
 * headline, one sentence of copy, then a rich centrepiece. Enforces the
 * rhythm rules from section 10.4 of the brief.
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
        "relative px-6 py-24 sm:py-28",
        centered && "text-center",
        className
      )}
    >
      <div className={cn("mx-auto max-w-6xl", headerClassName)}>
        <div
          className={cn(
            "mb-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-tertiary",
            centered && "justify-center"
          )}
        >
          <span className="h-px w-6 bg-hairline-strong" />
          {label}
        </div>
        <h2
          className={cn(
            "text-balance text-3xl font-semibold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl",
            centered ? "mx-auto max-w-3xl" : "max-w-3xl"
          )}
        >
          {title}
          {titleDim && <span className="text-fg-tertiary"> {titleDim}</span>}
        </h2>
        {copy && (
          <p
            className={cn(
              "mt-4 text-pretty text-[15px] text-fg-secondary sm:text-base",
              centered ? "mx-auto max-w-xl" : "max-w-xl"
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
