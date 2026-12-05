"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Youtube,
  AudioLines,
} from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type Tone = "amber" | "blue" | "coral" | "violet";

const CARDS: {
  type: string;
  icon: React.ElementType;
  tone: Tone;
  body: string;
  meta: string;
}[] = [
  {
    type: "PDFs",
    icon: FileText,
    tone: "amber",
    body: "Papers, reports and decks — parsed into page-anchored chunks.",
    meta: "page-level citations",
  },
  {
    type: "Web links",
    icon: Globe,
    tone: "blue",
    body: "Articles and docs, captured with headings and structure intact.",
    meta: "section-level refs",
  },
  {
    type: "YouTube",
    icon: Youtube,
    tone: "coral",
    body: "Transcripts pulled and timestamped for time-accurate citations.",
    meta: "timestamp refs",
  },
  {
    type: "Audio",
    icon: AudioLines,
    tone: "violet",
    body: "Calls and recordings transcribed and indexed for retrieval.",
    meta: "transcript refs",
  },
];

const FIELD: Record<Tone, { core: string; accent: string }> = {
  amber: { core: "rgba(255,197,49,0.22)", accent: "#FFC531" },
  blue: { core: "rgba(86,194,255,0.22)", accent: "#56C2FF" },
  coral: { core: "rgba(255,99,99,0.22)", accent: "#FF6363" },
  violet: { core: "rgba(184,146,255,0.22)", accent: "#B892FF" },
};

export function SourceCarousel() {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const reduced = usePrefersReducedMotion();
  const dragging = useRef(false);
  const startX = useRef(0);
  const startScroll = useRef(0);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      const center = el.scrollLeft + el.clientWidth / 2;
      const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const cc = c.offsetLeft + c.offsetWidth / 2;
        const d = Math.abs(cc - center);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const scrollBy = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 20 : 380;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  // pointer drag with inertia-ish momentum
  function onPointerDown(e: React.PointerEvent) {
    const el = scroller.current;
    if (!el) return;
    dragging.current = true;
    startX.current = e.clientX;
    startScroll.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    const el = scroller.current;
    if (!el || !dragging.current) return;
    el.scrollLeft = startScroll.current - (e.clientX - startX.current);
  }
  function onPointerUp() {
    dragging.current = false;
  }

  return (
    <section data-section="sources" data-ready="true" className="relative overflow-hidden">
      <ColorField tone="amber" intensity={0.5} />
      <SectionShell
        label="Any source"
        title="Bring whatever you"
        titleDim="read and listen to."
        copy="Every source type gets its own treatment — and its own citation anchor."
      >
        <div className="mb-8 flex items-end justify-between">
          <a
            href="https://github.com/masralai/psynapse/tree/main/docs"
            className="group inline-flex items-center gap-1.5 text-[12px] text-ash transition-colors hover:text-foreground"
          >
            Browse all loaders
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </a>
          <div className="flex items-center gap-3">
            <div className="hidden h-1 w-32 overflow-hidden rounded-full bg-white/10 sm:block">
              <div
                className="h-full rounded-full bg-coral transition-[width] duration-150"
                style={{ width: `${Math.max(12, progress * 100)}%` }}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => scrollBy(-1)}
                aria-label="Previous"
                className="grid size-8 place-items-center rounded-full border border-hairline text-ash transition-colors hover:text-foreground"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                onClick={() => scrollBy(1)}
                aria-label="Next"
                className="grid size-8 place-items-center rounded-full border border-hairline text-ash transition-colors hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative">
          {/* edge fade, as the reference clips the trailing card */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent"
          />
          <div
            ref={scroller}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            className="scrollbar-none flex cursor-grab gap-5 overflow-x-auto pb-4 [scrollbar-width:none] active:cursor-grabbing"
            style={{ scrollbarWidth: "none" }}
          >
            {CARDS.map((c, i) => (
              <SourceCard
                key={c.type}
                card={c}
                active={i === active}
                reduced={reduced}
              />
            ))}
          </div>
        </div>
      </SectionShell>
    </section>
  );
}

function SourceCard({
  card,
  active,
  reduced,
}: {
  card: (typeof CARDS)[number];
  active: boolean;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rx.set(py * -8);
    ry.set(px * 8);
    ref.current.style.setProperty("--gx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--gy", `${e.clientY - r.top}px`);
  }
  function onLeave() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <motion.div
      data-card
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      animate={{
        scale: active ? 1 : 0.94,
        opacity: active ? 1 : 0.6,
      }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        rotateX: rx,
        rotateY: ry,
        transformPerspective: 900,
        background: `radial-gradient(120% 85% at 50% 120%, ${FIELD[card.tone].core}, transparent 65%), #0b0c0e`,
      }}
      className="relative w-[280px] shrink-0 select-none overflow-hidden rounded-[20px] border border-hairline p-5 sm:w-[300px]"
    >
      {/* per-card colour atmosphere */}
      <div
        aria-hidden
        className="absolute -inset-8 -z-10 blur-2xl"
        style={{ background: `radial-gradient(circle at 30% 20%, ${FIELD[card.tone].core}, transparent 60%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 hover:opacity-100"
        style={{
          background: `radial-gradient(220px circle at var(--gx,50%) var(--gy,50%), ${FIELD[card.tone].core}, transparent 70%)`,
        }}
      />

      <div className="mb-4 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-[8px] border border-white/10 bg-black/40">
          <card.icon className="size-4" style={{ color: FIELD[card.tone].accent }} />
        </span>
        <div>
          <h3 className="text-[13px] font-medium text-ash">{card.type}</h3>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-fg-tertiary">
            {card.meta}
          </div>
        </div>
      </div>

      <p className="mb-4 text-[13px] leading-relaxed text-foreground/90">{card.body}</p>
      <div aria-hidden className="mb-4 h-px w-full bg-white/[0.07]" />

      <MiniDemo tone={card.tone} accent={FIELD[card.tone].accent} reduced={reduced} />
    </motion.div>
  );
}

/* --- live mini-demos, one per source type --- */
function MiniDemo({
  tone,
  accent,
  reduced,
}: {
  tone: Tone;
  accent: string;
  reduced: boolean;
}) {
  const [t, setT] = useState(reduced ? 3 : 0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setT((x) => (x + 1) % 6), 1400);
    return () => clearInterval(id);
  }, [reduced]);

  if (tone === "amber") {
    return (
      <div className="rounded-[8px] border border-white/[0.08] bg-black/30 p-3">
        {[0, 1, 2].map((r) => (
          <div
            key={r}
            className="mb-1.5 h-2 rounded-full transition-colors duration-500"
            style={{
              width: `${88 - r * 10}%`,
              background: t % 3 === r ? accent : "rgba(255,255,255,0.10)",
            }}
          />
        ))}
        <div
          className="mt-2 inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 font-mono text-[9px] font-medium"
          style={{ background: accent, color: "#0b0c0e" }}
        >
          p.{12 + (t % 4)}
        </div>
      </div>
    );
  }
  if (tone === "blue") {
    return (
      <div className="space-y-1.5 rounded-[8px] border border-white/[0.08] bg-black/30 p-3">
        {[0, 1, 2, 3].map((r) => (
          <div
            key={r}
            className="h-2 rounded-full transition-all duration-500"
            style={{
              width: r <= t % 4 ? `${80 - r * 14}%` : "20%",
              background: accent,
              opacity: r <= t % 4 ? 0.85 : 0.2,
            }}
          />
        ))}
      </div>
    );
  }
  if (tone === "coral") {
    return (
      <div className="rounded-[8px] border border-white/[0.08] bg-black/30 p-3">
        <div className="relative h-1.5 rounded-full bg-white/10">
          <div
            className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full transition-[left] duration-1000"
            style={{
              left: `${(t / 5) * 88}%`,
              background: accent,
              boxShadow: `0 0 10px ${accent}`,
            }}
          />
        </div>
        <div className="mt-2 font-mono text-[9px] text-fg-tertiary">
          0{Math.floor(t * 1.2)}:{String(10 + ((t * 7) % 50)).padStart(2, "0")}
        </div>
      </div>
    );
  }
  // audio — waveform
  return (
    <div className="flex h-11 items-center gap-[2px] rounded-[8px] border border-white/[0.08] bg-black/30 px-3">
      {Array.from({ length: 26 }).map((_, i) => (
        <span
          key={i}
          className="w-full rounded-full transition-all duration-500"
          style={{
            height: `${(20 + Math.abs(Math.sin((i + t) * 0.9)) * 62).toFixed(2)}%`,
            background: accent,
            opacity: 0.4 + Math.abs(Math.cos(i * 0.4)) * 0.5,
          }}
        />
      ))}
    </div>
  );
}
