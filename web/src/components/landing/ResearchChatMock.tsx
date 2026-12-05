"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FilePdf, GlobeSimple, Microphone, NotePencil, YoutubeLogo } from "@phosphor-icons/react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ToolStepRow } from "@/components/app/ToolStepRow";
import { mockAnswer, mockSources } from "@/lib/mock/data";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import type { SourceType, ToolStep } from "@/lib/types";

const STEPS: ToolStep[] = mockAnswer.toolSteps.map((t, i) => ({
  id: `s-${i}`,
  label: t.label,
  badge: t.badge || undefined,
  status: "done",
}));

const THREADS = [
  { title: "Trust drivers in RAG", active: true },
  { title: "Self-host economics" },
  { title: "2027 adoption outlook" },
  { title: "Evaluating retrieval" },
];

const SOURCE_TYPE_ICONS: Record<SourceType, typeof FilePdf> = {
  pdf: FilePdf,
  web: GlobeSimple,
  youtube: YoutubeLogo,
  audio: Microphone,
  note: NotePencil,
};

export function ResearchChatMock() {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState(reduced ? 99 : 0);
  const [typed, setTyped] = useState(reduced ? mockAnswer.content : "");
  const [interacted, setInteracted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useRef(true);

  useEffect(() => {
    if (reduced || interacted) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);

    const timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;
    const words = mockAnswer.content.split(/(\s+)/);

    const run = () => {
      if (cancelled) return;
      setPhase(0);
      setTyped("");
      let i = 0;
      const stepIn = (fn: () => void, ms: number) =>
        timers.push(setTimeout(() => !cancelled && inView.current && fn(), ms));
      stepIn(() => setPhase(1), 300);
      stepIn(() => setPhase(2), 900);
      stepIn(() => setPhase(3), 1500);
      const stream = () => {
        if (cancelled) return;
        if (i >= words.length) {
          stepIn(run, 4600);
          return;
        }
        i += 2;
        setTyped(words.slice(0, i).join(""));
        timers.push(setTimeout(stream, 16));
      };
      timers.push(setTimeout(stream, 1900));
    };
    run();
    return () => {
      cancelled = true;
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [reduced, interacted]);

  const visible = Math.min(STEPS.length, Math.max(0, phase));

  return (
    <section data-section="agent" data-ready="true" className="relative overflow-hidden">
     
      <SectionShell
        label="Agentic answers"
        title="Meet your"
        titleDim="research assistant."
        copy="It searches, reads and drafts — showing every step and every source as it goes. No black boxes."
        align="center"
      >
        <div ref={ref} className="mx-auto max-w-4xl">
          {/* app window */}
          <div
            onPointerDown={() => setInteracted(true)}
            className="overflow-hidden rounded-panel border border-hairline bg-background shadow-pop"
          >
            <div className="flex items-center gap-2 border-b border-hairline bg-surface-raised/70 px-4 py-2.5">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-[3px] border border-hairline bg-white/[0.04]" />
                <span className="h-2.5 w-2.5 rounded-[3px] border border-hairline bg-white/[0.04]" />
                <span className="h-2.5 w-2.5 rounded-[3px] border border-hairline bg-white/[0.04]" />
              </div>
              <span className="ml-3 font-mono text-[11px] text-fg-tertiary">
                psynapse — agent
              </span>
            </div>

            <div className="grid grid-cols-[150px_1fr]">
              {/* chat list */}
              <div className="hidden border-r border-hairline p-2 sm:block">
                <button className="mb-2 flex w-full items-center gap-1.5 rounded-md border border-hairline px-2 py-1.5 text-[11px] text-fg-secondary">
                  <span aria-hidden="true">+</span> New thread
                </button>
                {THREADS.map((t) => (
                  <div
                    key={t.title}
                    className={
                      "mb-0.5 flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] " +
                      (t.active ? "bg-white/[0.06] text-foreground" : "text-fg-tertiary")
                    }
                  >
                    <span className="truncate">{t.title}</span>
                  </div>
                ))}
              </div>

              {/* main thread */}
              <div className="p-5">
                <div className="mb-4 flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-surface-raised px-4 py-2.5 text-[13px] text-fg-secondary">
                    Summarise what the evidence says about trustworthy RAG.
                  </div>
                </div>

                <div className="space-y-0.5">
                  {STEPS.slice(0, visible).map((s, i) => (
                    <ToolStepRow key={s.id} step={s} index={i} />
                  ))}
                </div>

                {typed && (
                  <div className="reading mt-3 text-[14px] leading-[1.7] text-foreground/90">
                    {typed}
                    {typed.length < mockAnswer.content.length ? (
                      <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-coral align-middle" />
                    ) : (
                      <span className="ml-1 inline-flex flex-wrap gap-0.5 align-baseline">
                        {mockAnswer.citations.map((c) => (
                          <span
                            key={c.marker}
                            className="mx-0.5 inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-[4px] border border-coral/40 bg-coral-tint px-1 align-baseline font-mono text-[10px] text-coral"
                          >
                            {c.marker}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                )}

                {/* source chips settle beneath */}
                {typed.length >= mockAnswer.content.length && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex flex-wrap gap-1.5"
                  >
                    {mockSources.slice(0, 4).map((s) => (
                      <span
                        key={s.id}
                        className="rounded-full border border-hairline bg-surface-raised/60 px-2.5 py-1 font-mono text-[10px] text-fg-tertiary"
                      >
                        {s.title}
                      </span>
                    ))}
                  </motion.div>
                )}

                <div className="mt-4 flex items-center gap-2 rounded-lg border border-hairline bg-surface-raised/60 px-3 py-2.5">
                  <span aria-hidden="true" className="font-mono text-[10px] text-fg-tertiary">&gt;</span>
                  <span className="text-[13px] text-fg-tertiary">Ask anything…</span>
                </div>
              </div>
            </div>
          </div>

          {/* two smaller cards */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-card border border-hairline bg-card/60 p-5 glass-top">
              <div className="mb-2 text-[13px] font-medium">
                Quick ask
              </div>
              <p className="text-[12px] text-fg-tertiary">
                Summon a hotkey overlay from anywhere.
              </p>
              <div className="mt-4 flex items-center gap-1 rounded-full border border-hairline-strong bg-background/70 px-3 py-1.5">
                <span className="text-[11px] text-fg-tertiary">Ask across sources</span>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-[16px] border border-hairline bg-ink p-5">
              <div className="mb-2 text-[13px] font-medium">
                Context control
              </div>
              <p className="text-[12px] leading-relaxed text-fg-tertiary">
                Pick exactly which sources the answer may draw on. Anything
                unchecked is never retrieved.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {mockSources.slice(0, 4).map((s) => {
                  const Icon = SOURCE_TYPE_ICONS[s.type];
                  return (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-hairline bg-obsidian px-2 py-1 font-mono text-[10px] text-fg-secondary"
                    >
                      <Icon size={12} weight="regular" aria-hidden="true" />
                      {s.type}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </SectionShell>
    </section>
  );
}
