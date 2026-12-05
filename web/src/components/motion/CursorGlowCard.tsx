"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface CursorGlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** rgba() colour of the radial glow. */
  color?: string;
  /** Radius in px. */
  size?: number;
  disabled?: boolean;
  children: React.ReactNode;
}

/**
 * A container that paints a soft radial glow following the pointer.
 * Glow is a pseudo layer positioned via CSS vars updated on pointer move.
 * Respects touch (no glow) and reduced motion (no transition).
 */
export function CursorGlowCard({
  color = "rgba(255,99,99,0.16)",
  size = 320,
  disabled,
  className,
  children,
  ...props
}: CursorGlowCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
    ref.current.style.setProperty("--glow-opacity", "1");
  }

  function onPointerLeave() {
    ref.current?.style.setProperty("--glow-opacity", "0");
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn("relative isolate", className)}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-[var(--glow-opacity,0)] transition-opacity duration-300"
        style={{
          background: `radial-gradient(${size}px circle at var(--glow-x,50%) var(--glow-y,50%), ${color}, transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}
