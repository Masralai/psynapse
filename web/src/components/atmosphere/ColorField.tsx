"use client";

import { cn } from "@/lib/utils";

/**
 * A section's large, soft, blurred colour field. Composed of 2-3 overlapping
 * radial blobs that drift slowly (transform only) and fade to the base
 * background so sections blend without hard seams.
 *
 * Pure CSS animation (no JS) so it survives reduced-motion via the global
 * rule, and costs nothing on the main thread.
 */
const TONE = {
  a: "rgba(255,99,99,0.10)",
  b: "rgba(120,120,140,0.08)",
  c: "rgba(60,60,80,0.05)",
};

interface ColorFieldProps {
  className?: string;
  /** Opacity multiplier 0..1. */
  intensity?: number;
  /** Disable the slow drift (e.g. for pinned stages). */
  still?: boolean;
}

export function ColorField({
  className,
  intensity = 1,
  still = false,
}: ColorFieldProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
      style={{ opacity: intensity }}
    >
      <div
        className={cn(
          "absolute -left-[15%] top-[-20%] h-[80vh] w-[80vw] rounded-full blur-[120px]",
          !still && "motion-safe:animate-[fieldDriftA_32s_ease-in-out_infinite]"
        )}
        style={{ background: `radial-gradient(circle, ${TONE.a}, transparent 65%)` }}
      />
      <div
        className={cn(
          "absolute -right-[10%] top-[10%] h-[70vh] w-[70vw] rounded-full blur-[120px]",
          !still && "motion-safe:animate-[fieldDriftB_40s_ease-in-out_infinite]"
        )}
        style={{ background: `radial-gradient(circle, ${TONE.b}, transparent 65%)` }}
      />
      <div
        className={cn(
          "absolute bottom-[-20%] left-[25%] h-[60vh] w-[60vw] rounded-full blur-[130px]",
          !still && "motion-safe:animate-[fieldDriftA_36s_ease-in-out_infinite_reverse]"
        )}
        style={{ background: `radial-gradient(circle, ${TONE.c}, transparent 70%)` }}
      />
      {/* fade edges to base so sections blend */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/60" />
    </div>
  );
}
