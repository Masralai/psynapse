"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { duration, ease } from "@/lib/motion";

interface DrawInSVGProps {
  children: React.ReactNode;
  className?: string;
  /** Initial delay before the draw begins. */
  delay?: number;
  /** Floating drift once drawn (the blue-filled element). */
  float?: boolean;
  viewBox?: string;
}

/**
 * Wraps an inline SVG so its stroked paths draw themselves in on scroll
 * (stroke-dashoffset), then optionally float gently. Hover lift is handled by
 * the parent.
 */
export function DrawInSVG({
  children,
  className,
  delay = 0,
  float = false,
  viewBox,
}: DrawInSVGProps) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <svg className={className} viewBox={viewBox} aria-hidden>
        {children}
      </svg>
    );
  }

  return (
    <motion.svg
      className={className}
      viewBox={viewBox}
      aria-hidden
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-15% 0px" }}
      animate={
        float
          ? {
              y: [0, -6, 0],
              transition: { duration: 6, repeat: Infinity, ease: ease.inOut, delay: delay + 1.2 },
            }
          : undefined
      }
      variants={{ hidden: {}, visible: { transition: { delayChildren: delay } } }}
      style={{ transformBox: "fill-box", overflow: "visible" }}
    >
      {children}
    </motion.svg>
  );
}

/** A drawable stroked path. Use inside DrawInSVG. */
export function DrawStroke({
  d,
  delay = 0,
  className = "",
  strokeWidth = 1.25,
}: {
  d: string;
  delay?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      strokeWidth={strokeWidth}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      stroke="currentColor"
      initial={reduced ? false : { pathLength: 0, opacity: 0.2 }}
      variants={
        reduced
          ? undefined
          : {
              hidden: { pathLength: 0, opacity: 0.2 },
              visible: {
                pathLength: 1,
                opacity: 1,
                transition: { duration: duration.cinematic, ease: ease.inOut, delay },
              },
            }
      }
    />
  );
}
