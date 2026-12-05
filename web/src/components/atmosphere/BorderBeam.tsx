import { cn } from "@/lib/utils";

interface BorderBeamProps {
  className?: string;
  /** Seconds per loop. */
  duration?: number;
  /** Beam colour. */
  color?: string;
  /** Inset border radius to match the panel. */
  radius?: string;
}

/**
 * Animated travelling-light border on a panel: a conic gradient masked to a
 * 1px ring, rotating slowly. Pure CSS. Subtle by design.
 */
export function BorderBeam({
  className,
  duration = 5,
  color = "rgba(255,99,99,0.6)",
  radius = "inherit",
}: BorderBeamProps) {
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-[1] overflow-hidden", className)}
      style={{ borderRadius: radius }}
    >
      <span
        className="absolute inset-0"
        style={{
          padding: "1px",
          borderRadius: radius,
          background: `conic-gradient(from var(--beam-angle,0deg), transparent 0deg, ${color} 40deg, transparent 120deg, transparent 360deg)`,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          animation: `beamSpin ${duration}s linear infinite`,
        }}
      />
    </span>
  );
}
