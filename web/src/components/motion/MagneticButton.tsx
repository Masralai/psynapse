"use client";

import { useRef } from "react";
import { ease } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

interface MagneticButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max pointer offset in px. */
  strength?: number;
  children: React.ReactNode;
}

/**
 * Wraps content and pulls it toward the pointer with a small, eased offset.
 * Reset on leave. Disabled for touch and reduced motion.
 */
export function MagneticButton({
  strength = 8,
  className,
  children,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    ref.current.style.transition = `transform 90ms ${"ease-out"}`;
    ref.current.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
  }

  function onLeave() {
    if (!ref.current) return;
    ref.current.style.transition = `transform 350ms cubic-bezier(${ease.out.join(",")})`;
    ref.current.style.transform = "translate(0,0)";
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("inline-block will-change-transform", className)}
      {...props}
    >
      {children}
    </div>
  );
}
