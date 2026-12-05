"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightProps {
  /** rgba colour of the highlight. */
  color?: string;
  /** Radius px. */
  size?: number;
  className?: string;
}

/**
 * A cursor-tracked radial highlight. Attach to a section; the light follows
 * the pointer within it. Pointer-only (no touch), pure CSS vars, no re-render.
 */
export function Spotlight({
  color = "rgba(255,99,99,0.10)",
  size = 480,
  className,
}: SpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--sx", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--sy", `${e.clientY - rect.top}px`);
    ref.current.style.setProperty("--so", "1");
  }
  function onLeave() {
    ref.current?.style.setProperty("--so", "0");
  }

  return (
    <div
      ref={ref}
      aria-hidden
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("pointer-events-none absolute inset-0 -z-[5]", className)}
      style={{
        background: `radial-gradient(${size}px circle at var(--sx,50%) var(--sy,0%), ${color}, transparent 70%)`,
        opacity: "var(--so,0)" as unknown as number,
        transition: "opacity 400ms ease-out",
      }}
    />
  );
}
