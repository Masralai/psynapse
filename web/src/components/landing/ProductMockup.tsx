"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FilePdf, GlobeSimple, Microphone, NotePencil, YoutubeLogo } from "@phosphor-icons/react";
import { mockAnswer, mockChunks, mockSources } from "@/lib/mock/data";
import { StatusDot } from "@/components/app/StatusDot";

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { appMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { SourceType } from "@/lib/types";

const QUESTION = "Why do teams adopt citation-backed RAG?";

const STEPS = [
  { label: "Searching indexed sources", badge: "3" },
  { label: "Reading matched passages", badge: "5" },
  { label: "Drafting answer", badge: "" },
];

const SOURCE_TYPE_ICONS: Record<SourceType, typeof FilePdf> = {
  pdf: FilePdf,
  web: GlobeSimple,
  youtube: YoutubeLogo,
  audio: Microphone,
  note: NotePencil,
};

const SOURCE_TYPE_STYLES: Record<SourceType, string> = {
  pdf: "text-type-pdf border-type-pdf/30 bg-type-pdf/10",
  web: "text-type-web border-type-web/30 bg-type-web/10",
  youtube: "text-type-youtube border-type-youtube/30 bg-type-youtube/10",
  audio: "text-type-audio border-type-audio/30 bg-type-audio/10",
  note: "text-type-note border-type-note/30 bg-type-note/10",
};

type Phase = "idle" | "typing" | "tools" | "stream" | "cite" | "hold";

/**
 * The real app UI, auto-playing a 12s loop: a question types, tool-step rows
 * resolve, the answer streams, citation chips pop in, a chip lights, and its
 * passage highlights in the source viewer. Pauses off-screen; stops looping on
 * pointer interaction. Reduced motion shows the final composed state.
 */
export function ProductMockup({
  className,
  autoPlay = true,
}: {
  className?: string;
  autoPlay?: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>(reduced ? "hold" : "idle");
  const [typedQ, setTypedQ] = useState(reduced ? QUESTION : "");
  const [typedA, setTypedA] = useState(reduced ? mockAnswer.content : "");
  const [stepCount, setStepCount] = useState(reduced ? STEPS.length : 0);
  const [cited, setCited] = useState(reduced);
  const [interacted, setInteracted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useRef(true);

  useEffect(() => {
    if (reduced || interacted || !autoPlay) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => (inView.current = e.isIntersecting),
      { threshold: 0.25 }
    );
    io.observe(el);

    let timers: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((r) => timers.push(setTimeout(r, ms)));

    async function run() {
      while (!cancelled) {
        if (!inView.current) {
          await wait(400);
          continue;
        }
        setPhase("idle");
        setTypedQ("");
        setTypedA("");
        setStepCount(0);
        setCited(false);

        // type question
        setPhase("typing");
        for (let i = 1; i <= QUESTION.length; i++) {
          if (cancelled) return;
          if (!inView.current) break;
          setTypedQ(QUESTION.slice(0, i));
          await wait(26);
        }
        await wait(300);

        // resolve tool rows
        setPhase("tools");
        for (let i = 1; i <= STEPS.length; i++) {
          if (cancelled) return;
          setStepCount(i);
          await wait(560);
        }
        await wait(200);

        // stream answer
        setPhase("stream");
        const words = mockAnswer.content.split(/(\s+)/);
        for (let i = 0; i <= words.length; i += 2) {
          if (cancelled) return;
          if (!inView.current) break;
          setTypedA(words.slice(0, i).join(""));
          await wait(18);
        }
        await wait(150);

        // cite + highlight
        setPhase("cite");
        setCited(true);
        await wait(2600);
        setPhase("hold");
        await wait(1400);
      }
    }
    run();
    return () => {
      cancelled = true;
      io.disconnect();
      timers.forEach(clearTimeout);
      timers = [];
    };
  }, [reduced, interacted, autoPlay]);

  const highlightedChunk = cited ? mockChunks[0] : null;
  const sources = mockSources.slice(0, 6);

  return (
    <div
      ref={ref}
      onPointerDown={() => setInteracted(true)}
      className={cn(
        "overflow-hidden rounded-panel border border-hairline bg-background shadow-pop",
        className
      )}
    >
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-hairline bg-surface-raised/70 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-[3px] border border-hairline bg-white/[0.04]" />
          <span className="h-2.5 w-2.5 rounded-[3px] border border-hairline bg-white/[0.04]" />
          <span className="h-2.5 w-2.5 rounded-[3px] border border-hairline bg-white/[0.04]" />
        </div>
        <div className="ml-3 flex items-center gap-1.5 text-[11px] text-fg-tertiary">
          Q3 Strategy Review
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className=" hidden items-center gap-1 rounded-md border border-hairline bg-background/60 px-2 py-0.5 text-[10px] text-fg-tertiary sm:flex">
            gpt-4o <span aria-hidden="true" className="text-[9px]">▾</span>
          </span>
          <span className="flex items-center gap-1.5 rounded-md border border-hairline bg-background/60 px-2 py-0.5 text-[11px] text-fg-tertiary">
            <span className="hidden font-mono text-[10px] sm:inline">Search</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[1fr] sm:grid-cols-[190px_1fr] md:grid-cols-[200px_1fr_190px]">
        {/* sources */}
        <div className="hidden border-r border-hairline p-2 sm:block">
          <div className="mb-1 flex items-center justify-between px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
            Sources <span>9</span>
          </div>
          <ul className="space-y-0.5">
            {sources.map((s) => {
              const Icon = SOURCE_TYPE_ICONS[s.type];
              return (
                <li
                  key={s.id}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-fg-secondary"
                >
                  <span
                    className={cn(
                      "inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] border",
                      SOURCE_TYPE_STYLES[s.type]
                    )}
                    aria-hidden="true"
                  >
                    <Icon size={12} weight="regular" />
                  </span>
                  <span className="truncate">{s.title}</span>
                  <StatusDot status={s.status} className="ml-auto" />
                </li>
              );
            })}
          </ul>
          <button className="mt-1 flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] text-fg-secondary transition-colors hover:bg-white/[0.03] hover:text-foreground">
            + Add source
          </button>
        </div>

        {/* chat */}
        <div className="min-h-[300px] p-4">
          <div className="mb-3 flex justify-end">
            <div className="max-w-[85%] rounded-xl rounded-tr-sm bg-surface-raised px-3 py-2 text-[13px] text-fg-secondary">
              {typedQ || <span className="text-fg-tertiary">Ask a question…</span>}
              {phase === "typing" && (
                <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-coral align-middle" />
              )}
            </div>
          </div>

          {/* tool rows */}
          <div className="space-y-0.5">
            {STEPS.slice(0, stepCount).map((s, i) => (
              <div
                key={s.label}
                className="flex items-center gap-2 py-0.5 text-[12px] text-fg-tertiary"
              >
                
                {s.label}
                {s.badge && (
                  <span className="rounded-full border border-hairline bg-surface-raised px-1.5 font-mono text-[10px] tabular">
                    {s.badge}
                  </span>
                )}
                {i === stepCount - 1 && phase === "tools" && (
                  <span className="ml-1 animate-pulse font-mono text-[9px] text-fg-tertiary" aria-hidden="true">…</span>
                )}
              </div>
            ))}
          </div>

          {typedA && (
            <div className="reading mt-2 text-[13px] leading-[1.65] text-fg-secondary">
              {typedA.split(/(\[\d+\])/g).map((part, i) => {
                const m = part.match(/^\[(\d+)\]$/);
                if (m) {
                  const cit = mockAnswer.citations.find(
                    (c) => c.marker === Number(m[1])
                  );
                  if (!cit) return null;
                  return (
                    <span
                      key={i}
                      className={cn(
                        "mx-0.5 inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-[4px] border px-1 align-baseline font-mono text-[10px]",
                        cited && cit.marker === 1
                          ? "border-coral bg-coral/25 text-coral shadow-[0_0_12px_rgba(255,99,99,0.5)]"
                          : "border-coral/40 bg-coral-tint text-coral"
                      )}
                    >
                      {cit.marker}
                    </span>
                  );
                }
                return <span key={i}>{part}</span>;
              })}
              {phase === "stream" && (
                <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-coral align-middle" />
              )}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2 rounded-lg border border-hairline bg-surface-raised/60 px-3 py-2">
            <span aria-hidden="true" className="font-mono text-[10px] text-fg-tertiary">&gt;</span>
            <span className="text-[12px] text-fg-tertiary">Ask a follow-up…</span>
          </div>
        </div>

        {/* source viewer / studio */}
        <div className="hidden border-l border-hairline p-2 md:block">
          <div className="mb-1 px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
            Passage
          </div>
          <AnimatePresence mode="wait">
            {highlightedChunk ? (
              <motion.div
                key="chunk"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={appMotion.ui}
                className="rounded-lg border border-coral/50 bg-coral-tint p-2"
              >
                <div className="mb-1 font-mono text-[9px] text-coral">
                  {highlightedChunk.ref}
                </div>
                <p className="text-[11px] leading-relaxed text-foreground/90">
                  {highlightedChunk.text}
                </p>
              </motion.div>
            ) : (
              <motion.div key="tiles" exit={{ opacity: 0 }} className="space-y-1">
                {["Summary", "Study guide", "FAQ", "Timeline", "Audio"].map((t) => (
                  <div
                    key={t}
                    className="rounded-lg border border-hairline bg-card/60 px-2 py-2 text-[12px] text-fg-secondary"
                  >
                    {t}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* status bar */}
      <div className="flex items-center gap-3 border-t border-hairline bg-surface-raised/60 px-4 py-1.5 font-mono text-[9px] text-fg-tertiary">
        <span className="flex items-center gap-1">
          
          indexed
        </span>
        <span>147 chunks</span>
        <span className="ml-auto flex items-center gap-1">gpt-4o</span>
      </div>
    </div>
  );
}
