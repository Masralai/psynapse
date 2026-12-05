import { cn } from "@/lib/utils";

interface FigFrameProps {
  /** e.g. "FIG_01" */
  label: string;
  /** Optional caption under the frame (mono, small). */
  caption?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Hairline-grid frame with a mono FIG_0X label in the corner and a dotted
 * field background. Wraps isometric feature illustrations.
 */
export function FigFrame({ label, caption, className, children }: FigFrameProps) {
  return (
    <figure className={cn("relative", className)}>
      <div className="relative overflow-hidden rounded-panel border border-hairline bg-surface-raised/40">
        <div aria-hidden className="absolute inset-0 hairline-grid opacity-60" />
        <div aria-hidden className="absolute inset-0 dot-grid opacity-40" />
        {/* corner ticks */}
        <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l border-t border-hairline-strong" />
        <span className="pointer-events-none absolute right-0 top-0 h-3 w-3 border-r border-t border-hairline-strong" />
        <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-hairline-strong" />
        <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-hairline-strong" />

        <span className="absolute left-4 top-3 font-mono text-[11px] tracking-widest text-fg-tertiary">
          {label}
        </span>

        <div className="relative p-6">{children}</div>
      </div>
      {caption && (
        <figcaption className="mt-2 px-1 font-mono text-[11px] text-fg-tertiary">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
