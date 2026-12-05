"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as Popover from "@radix-ui/react-popover";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { mockAnswer } from "@/lib/mock/data";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const SENTENCES = [
  {
    text: "Grounded generation is the biggest driver of trust — a 38% drop in hallucination, with citation coverage at 94%.",
    marker: 1,
  },
  {
    text: "Gartner projects enterprise adoption to reach 60% by 2027, with auditability as the leading buying criterion.",
    marker: 2,
  },
  {
    text: "The keynote makes it explicit: trust is a property of the whole pipeline, not a bolt-on.",
    marker: 3,
  },
];

type Thread = { d: string; marker: number };

/**
 * The signature citations moment. As the section enters view, the answer is
 * written sentence by sentence and each sentence draws a coloured SVG thread
 * to its source passage card, which lifts and highlights. The toggle controls
 * the threads. Blue field.
 */
export function CitationsDemo() {
  const reduced = usePrefersReducedMotion();
  const [mapping, setMapping] = useState(true);
  const [revealed, setRevealed] = useState(reduced ? SENTENCES.length : 0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useRef(false);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (reduced) {
      setRevealed(SENTENCES.length);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !inView.current) {
          inView.current = true;
          let i = 0;
          const tick = () => {
            i++;
            setRevealed(i);
            if (i < SENTENCES.length) setTimeout(tick, 900);
          };
          setTimeout(tick, 300);
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Measure chip → card positions and build bezier threads (desktop only).
  const measure = useCallback(() => {
    const root = ref.current;
    if (!root) return;
    if (window.innerWidth < 1024) {
      setThreads([]);
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const next: Thread[] = [];
    SENTENCES.forEach((_, i) => {
      const chip = chipRefs.current[i];
      const card = cardRefs.current[i];
      if (!chip || !card) return;
      const c = chip.getBoundingClientRect();
      const k = card.getBoundingClientRect();
      const x1 = c.right - rootRect.left;
      const y1 = c.top + c.height / 2 - rootRect.top;
      const x2 = k.left - rootRect.left;
      const y2 = k.top + 24 - rootRect.top;
      const mx = (x1 + x2) / 2;
      next.push({
        marker: SENTENCES[i].marker,
        d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`,
      });
    });
    setThreads(next);
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, revealed]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    const t = setTimeout(measure, 200);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
    };
  }, [measure]);

  return (
    <section className="relative overflow-hidden">
      <ColorField tone="blue" />
      <SectionShell
        label="Verifiable answers"
        title="Every claim has"
        titleDim="a receipt."
        copy="Each sentence threads to the exact passage, page and chunk. Toggle the map to trace the evidence."
      >
        <div
          ref={ref}
          className="relative"
        >
          {/* measurement wrapper keeps svg + columns in one coordinate space */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-[11px] text-fg-tertiary">
              <span className="size-1.5 rounded-full bg-info" />
              {revealed}/{SENTENCES.length} sentences traced
            </div>
            <button
              onClick={() => setMapping((m) => !m)}
              className="inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-surface-raised/60 px-4 py-2 text-[13px] text-fg-secondary transition-colors hover:text-foreground"
            >
              <span
                className={cn(
                  "relative h-4 w-7 rounded-full transition-colors",
                  mapping ? "bg-info" : "bg-white/15"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-3 rounded-full bg-white transition-transform",
                    mapping ? "translate-x-3.5" : "translate-x-0.5"
                  )}
                />
              </span>
              Map answer to passages
            </button>
          </div>

          <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-20">
            {/* threads overlay */}
            {mapping && threads.length > 0 && (
              <svg
                aria-hidden
                className="pointer-events-none absolute inset-0 hidden lg:block"
                width="100%"
                height="100%"
              >
                {threads.map((t) => {
                  const on = revealed >= t.marker;
                  const active = hovered === t.marker - 1;
                  return (
                    <motion.path
                      key={t.marker}
                      d={t.d}
                      fill="none"
                      stroke={active ? "rgba(86,194,255,0.95)" : "rgba(86,194,255,0.5)"}
                      strokeWidth={active ? 1.6 : 1}
                      strokeDasharray="4 5"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{
                        pathLength: on ? 1 : 0,
                        opacity: on ? 1 : 0,
                      }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    />
                  );
                })}
              </svg>
            )}

            {/* answer column */}
            <div className="rounded-panel border border-hairline bg-card/60 p-6 glass-top">
              <div className="mb-4 font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
                Answer
              </div>
              <div className="reading space-y-3 text-[15px] leading-[1.7] text-foreground/90">
                {SENTENCES.map((s, i) => {
                  const cit = mockAnswer.citations[i];
                  const on = revealed > i;
                  return (
                    <motion.p
                      key={i}
                      initial={false}
                      animate={{ opacity: on ? 1 : 0.12 }}
                      transition={{ duration: 0.5 }}
                      onMouseEnter={() => setHovered(i)}
                      onMouseLeave={() => setHovered(null)}
                      className={cn(
                        "relative transition-colors",
                        hovered === i && "text-foreground"
                      )}
                    >
                      {s.text}
                      <Popover.Root>
                        <Popover.Trigger asChild>
                          <button
                            ref={(el) => {
                              chipRefs.current[i] = el;
                            }}
                            className={cn(
                              "mx-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] border px-1 align-baseline font-mono text-[11px] leading-none transition-all",
                              mapping && on
                                ? "border-info/50 bg-info/15 text-info"
                                : "border-coral/40 bg-coral-tint text-coral"
                            )}
                            aria-label={`Citation ${s.marker}`}
                          >
                            {s.marker}
                          </button>
                        </Popover.Trigger>
                        <Popover.Portal>
                          <Popover.Content
                            sideOffset={8}
                            className="z-50 w-80 rounded-lg border border-hairline-strong bg-popover p-3 shadow-pop"
                          >
                            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-fg-secondary">
                              {cit.label}
                              <span className="ml-auto rounded-full bg-coral-tint px-1.5 text-[10px] text-coral">
                                {cit.chunkId}
                              </span>
                            </div>
                            <p className="text-[13px] leading-relaxed text-fg-secondary">
                              {cit.excerpt}
                            </p>
                          </Popover.Content>
                        </Popover.Portal>
                      </Popover.Root>
                    </motion.p>
                  );
                })}
              </div>
            </div>

            {/* passage column */}
            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
                Source passages
              </div>
              {SENTENCES.map((s, i) => {
                const cit = mockAnswer.citations[i];
                const on = revealed > i;
                const active = hovered === i;
                return (
                  <motion.div
                    key={i}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    initial={false}
                    animate={{
                      opacity: on ? 1 : 0.15,
                      x: active ? 4 : 0,
                      borderColor:
                        active || (mapping && on)
                          ? "rgba(86,194,255,0.5)"
                          : "rgba(255,255,255,0.07)",
                      backgroundColor:
                        active || (mapping && on)
                          ? "rgba(86,194,255,0.08)"
                          : "rgba(17,18,22,0.6)",
                    }}
                    transition={{ duration: 0.4 }}
                    className="rounded-lg border p-3"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="font-mono text-[10px] text-info">
                        [{s.marker}]
                      </span>
                      <span className="truncate font-mono text-[11px] text-fg-secondary">
                        {cit.label}
                      </span>
                      <span className="ml-auto rounded-full bg-background/60 px-1.5 font-mono text-[10px] text-fg-tertiary">
                        {cit.chunkId}
                      </span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-fg-secondary">
                      {cit.excerpt}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </SectionShell>
    </section>
  );
}
