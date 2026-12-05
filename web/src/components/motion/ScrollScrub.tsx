"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

interface ScrollScrubProps {
  /** Text split into words and brightened progressively as you scroll. */
  text: string;
  className?: string;
  /** Fraction of viewport progress over which words brighten. */
  span?: number;
}

/**
 * Large paragraph whose words brighten one-by-one, scrubbed to scroll
 * position. Uses a rAF-throttled scroll listener (no ScrollTrigger pinning)
 * so it composes cleanly with Lenis. Reduced motion / no JS → fully lit.
 */
export function ScrollScrub({ text, className, span = 0.6 }: ScrollScrubProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    const words = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-word]"));
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // progress 0 when element enters bottom, 1 once it passes span*vh
      const start = vh * 0.85;
      const end = vh * (0.85 - span);
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const lit = Math.floor(p * words.length);
      for (let i = 0; i < words.length; i++) {
        words[i].style.opacity = i < lit ? "1" : "0.18";
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, span, text]);

  return (
    <p ref={ref} className={cn("reading-none", className)}>
      {text.split(/\s+/).map((word, i) => (
        <span
          key={i}
          data-word
          className="transition-opacity duration-200"
          style={{ opacity: reduced ? 1 : 0.18 }}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
