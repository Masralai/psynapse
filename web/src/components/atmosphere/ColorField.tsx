"use client";

import { cn } from "@/lib/utils";

export type FieldTone =
  | "coral"
  | "magenta"
  | "blue"
  | "teal"
  | "amber"
  | "violet"
  | "neutral";

/**
 * A section's large, soft, blurred colour field. Composed of 2-3 overlapping
 * radial blobs that drift slowly (transform only) and fade to the base
 * background so sections blend without hard seams.
 *
 * Pure CSS animation (no JS) so it survives reduced-motion via the global
 * rule, and costs nothing on the main thread.
 */
const TONES: Record<FieldTone, { a: string; b: string; c: string }> = {
  coral: {
    a: "rgba(255,99,99,0.22)",
    b: "rgba(176,38,140,0.16)",
    c: "rgba(255,99,99,0.08)",
  },
  magenta: {
    a: "rgba(176,38,140,0.18)",
    b: "rgba(255,99,99,0.14)",
    c: "rgba(90,40,120,0.10)",
  },
  blue: {
    a: "rgba(86,194,255,0.18)",
    b: "rgba(77,141,255,0.14)",
    c: "rgba(40,70,140,0.08)",
  },
  teal: {
    a: "rgba(89,212,153,0.15)",
    b: "rgba(63,179,165,0.14)",
    c: "rgba(20,80,70,0.08)",
  },
  amber: {
    a: "rgba(255,197,49,0.13)",
    b: "rgba(255,140,49,0.10)",
    c: "rgba(120,80,20,0.06)",
  },
  violet: {
    a: "rgba(184,146,255,0.16)",
    b: "rgba(130,90,220,0.12)",
    c: "rgba(70,50,120,0.08)",
  },
  neutral: {
    a: "rgba(255,99,99,0.10)",
    b: "rgba(120,120,140,0.08)",
    c: "rgba(60,60,80,0.05)",
  },
};

interface ColorFieldProps {
  tone?: FieldTone;
  className?: string;
  /** Opacity multiplier 0..1. */
  intensity?: number;
  /** Disable the slow drift (e.g. for pinned stages). */
  still?: boolean;
}

export function ColorField({
  tone = "coral",
  className,
  intensity = 1,
  still = false,
}: ColorFieldProps) {
  const c = TONES[tone];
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
        style={{ background: `radial-gradient(circle, ${c.a}, transparent 65%)` }}
      />
      <div
        className={cn(
          "absolute -right-[10%] top-[10%] h-[70vh] w-[70vw] rounded-full blur-[120px]",
          !still && "motion-safe:animate-[fieldDriftB_40s_ease-in-out_infinite]"
        )}
        style={{ background: `radial-gradient(circle, ${c.b}, transparent 65%)` }}
      />
      <div
        className={cn(
          "absolute bottom-[-20%] left-[25%] h-[60vh] w-[60vw] rounded-full blur-[130px]",
          !still && "motion-safe:animate-[fieldDriftA_36s_ease-in-out_infinite_reverse]"
        )}
        style={{ background: `radial-gradient(circle, ${c.c}, transparent 70%)` }}
      />
      {/* fade edges to base so sections blend */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/60" />
    </div>
  );
}
