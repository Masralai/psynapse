"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { ColorField } from "@/components/atmosphere/ColorField";
import { ScrollScrub } from "@/components/motion/ScrollScrub";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const TASKS = [
  "Summarise the corpus",
  "Compare the two reports",
  "Quiz me on key terms",
  "Outline a board memo",
  "Generate an audio briefing",
];

export function ScrollReveal() {
  const reduced = usePrefersReducedMotion();
  const [lit, setLit] = useState(reduced ? TASKS.length : 0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.6)));
      setLit(Math.round(p * TASKS.length));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced]);

  return (
    <section data-section="what-else" data-ready="true" className="relative overflow-hidden py-32">
      <ColorField tone="violet" intensity={0.5} still />
      <div ref={ref} className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <ScrollScrub
          text="It can summarise. Compare. Quiz. Outline. Generate audio. And much, much more."
          className="text-balance text-[27px] font-normal leading-[1.25] tracking-[0.004em] text-foreground"
        />

        {/* notes panel that ticks as the statement brightens */}
        <div className="relative overflow-hidden rounded-panel border border-hairline bg-card/70 p-5 glass-top">
          <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
            <span className="size-1.5 rounded-full bg-violet" /> Studio notes
          </div>
          <ul className="space-y-2">
            {TASKS.map((t, i) => {
              const on = i < lit;
              return (
                <li key={t} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded border transition-colors duration-300",
                      on
                        ? "border-violet/60 bg-violet/20 text-violet"
                        : "border-hairline-strong text-transparent"
                    )}
                  >
                    <Check className="size-2.5" />
                  </span>
                  <span
                    className={cn(
                      "text-[13px] transition-colors duration-300",
                      on ? "text-foreground" : "text-fg-tertiary"
                    )}
                  >
                    {t}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 rounded-md border border-hairline bg-background/50 p-2 font-mono text-[10px] text-fg-tertiary">
            cited: annual-report-2025 · p.14 · c#2
          </div>
        </div>
      </div>
    </section>
  );
}
