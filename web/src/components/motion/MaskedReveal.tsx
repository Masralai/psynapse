"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { duration, ease, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface MaskedRevealProps {
  /** Each entry renders on its own line and reveals in sequence. */
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  delay?: number;
  /** Stagger between lines. */
  lineStagger?: number;
}

/**
 * Masked line-by-line slide-up reveal. The signature headline animation.
 * Reduced motion → simple fade with no transform.
 */
export function MaskedReveal({
  lines,
  className,
  lineClassName,
  as = "h2",
  delay = 0,
  lineStagger = stagger.loose,
}: MaskedRevealProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = motion[as];

  if (reduced) {
    const Static = as;
    return (
      <Static className={className}>
        {lines.map((line, i) => (
          <span key={i} className={cn("block", lineClassName)}>
            {line}
          </span>
        ))}
      </Static>
    );
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: lineStagger, delayChildren: delay } },
      }}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden">
          <motion.span
            className={cn("block", lineClassName)}
            variants={{
              hidden: { y: "110%" },
              visible: { y: 0, transition: { duration: duration.slow, ease: ease.out } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
