"use client";

import { cn } from "@/lib/utils";
import { CursorGlowCard } from "@/components/motion/CursorGlowCard";

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Glow colour on hover. Defaults to coral. */
  glow?: "coral" | "blue" | "green" | "amber" | "violet";
  /** Follow the pointer with the glow. */
  interactive?: boolean;
  children: React.ReactNode;
}

const glowColor: Record<NonNullable<GlowCardProps["glow"]>, string> = {
  coral: "rgba(255,99,99,0.16)",
  blue: "rgba(77,141,255,0.16)",
  green: "rgba(89,212,153,0.16)",
  amber: "rgba(255,197,49,0.16)",
  violet: "rgba(184,146,255,0.16)",
};

/**
 * Machined-glass card with a cursor-following radial glow and hairline border.
 */
export function GlowCard({
  glow = "coral",
  interactive = true,
  className,
  children,
  ...props
}: GlowCardProps) {
  return (
    <CursorGlowCard
      color={glowColor[glow]}
      disabled={!interactive}
      className={cn(
        "group relative overflow-hidden rounded-card border border-hairline bg-card/70 backdrop-blur-sm glass-top",
        "transition-colors duration-200 hover:border-hairline-strong",
        className
      )}
      {...props}
    >
      {children}
    </CursorGlowCard>
  );
}
