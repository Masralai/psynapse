"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

interface PinnedStageProps {
  /** Number of scroll "beats" the stage stays pinned for. */
  beats?: number;
  /** Rendered as render(beatIndex) — swap internal state as you scroll. */
  children: (progress: number) => React.ReactNode;
  className?: string;
  /** Height of one beat in vh. */
  beatHeightVh?: number;
}

/**
 * A sticky stage that stays fixed while the page scrolls through its beats,
 * reporting the active beat index (0..beats-1) so the child mockup can change
 * state (sources fill in, a question types, citations light up). Reduced
 * motion → renders the final beat statically.
 */
export function PinnedStage({
  beats = 3,
  children,
  className,
  beatHeightVh = 80,
}: PinnedStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = wrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) return;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = scrolled / total;
      setBeat(Math.min(beats - 1, Math.floor(p * beats)));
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
  }, [beats, reduced]);

  if (reduced) {
    return <div className={className}>{children(beats - 1)}</div>;
  }

  return (
    <div
      ref={wrapRef}
      className={cn("relative", className)}
      style={{ height: `${beats * beatHeightVh}vh` }}
    >
      <div className="sticky top-0 flex h-screen items-center justify-center">
        {children(beat)}
      </div>
    </div>
  );
}
