import { cn } from "@/lib/utils";

interface KbdProps {
  children: React.ReactNode;
  className?: string;
  /** Render with a pressed/depressed look (used in shortcut demos). */
  pressed?: boolean;
}

/**
 * Raised dark key-cap. Used everywhere a shortcut appears.
 */
export function Kbd({ children, className, pressed }: KbdProps) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-hairline-strong bg-surface-raised px-1.5 font-mono text-[11px] leading-none text-fg-secondary",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_0_rgba(0,0,0,0.6)]",
        "transition-transform duration-150",
        pressed && "translate-y-px shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)] text-foreground",
        className
      )}
    >
      {children}
    </kbd>
  );
}

/** Convenience: formats a combo like "⌘ K" or "Ctrl K". */
export function KbdGroup({
  keys,
  className,
}: {
  keys: (string | React.ReactNode)[];
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {keys.map((k, i) => (
        <Kbd key={i}>{k}</Kbd>
      ))}
    </span>
  );
}
