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

const FIELD: Record<Tone, string> = {
  amber: "rgba(255,197,49,0.16)",
  blue: "rgba(86,194,255,0.16)",
  coral: "rgba(255,99,99,0.16)",
  violet: "rgba(184,146,255,0.16)",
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
    <section className="relative overflow-hidden">
      <ColorField tone="amber" intensity={0.5} />
      <SectionShell
        label="Any source"
        title="Bring whatever you"
        titleDim="read and listen to."
        copy="Every source type gets its own treatment — and its own citation anchor."
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-coral transition-[width] duration-150"
              style={{ width: `${Math.max(12, progress * 100)}%` }}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => scrollBy(-1)}
              aria-label="Previous"
              className="grid size-9 place-items-center rounded-full border border-hairline-strong bg-surface-raised/60 text-fg-secondary transition-colors hover:bg-white/5 hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              aria-label="Next"
              className="grid size-9 place-items-center rounded-full border border-hairline-strong bg-surface-raised/60 text-fg-secondary transition-colors hover:bg-white/5 hover:text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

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
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="relative w-[300px] shrink-0 select-none overflow-hidden rounded-panel border border-hairline bg-card/70 p-6 glass-top sm:w-[340px]"
    >
      {/* per-card colour atmosphere */}
      <div
        aria-hidden
        className="absolute -inset-8 -z-10 blur-2xl"
        style={{ background: `radial-gradient(circle at 30% 20%, ${FIELD[card.tone]}, transparent 60%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 hover:opacity-100"
        style={{
          background: `radial-gradient(220px circle at var(--gx,50%) var(--gy,50%), ${FIELD[card.tone]}, transparent 70%)`,
        }}
      />

      <div className="mb-5 flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-lg border border-hairline bg-background/50">
          <card.icon className="size-4 text-foreground/80" />
        </span>
        <div>
          <h3 className="text-[15px] font-medium">{card.type}</h3>
          <div className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
            {card.meta}
          </div>
        </div>
      </div>

      <p className="mb-5 text-[13px] leading-relaxed text-fg-secondary">{card.body}</p>

      <MiniDemo tone={card.tone} reduced={reduced} />
    </motion.div>
  );
}

/* --- live mini-demos, one per source type --- */
function MiniDemo({ tone, reduced }: { tone: Tone; reduced: boolean }) {
  const [t, setT] = useState(reduced ? 3 : 0);
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setT((x) => (x + 1) % 6), 1400);
    return () => clearInterval(id);
  }, [reduced]);

  if (tone === "amber") {
    return (
      <div className="rounded-lg border border-hairline bg-background/50 p-3">
        {[0, 1, 2].map((r) => (
          <div
            key={r}
            className="mb-1.5 h-2 rounded-full transition-colors duration-500"
            style={{
              width: `${90 - r * 12}%`,
              background: t % 3 === r ? "rgba(255,197,49,0.7)" : "rgba(255,255,255,0.1)",
            }}
          />
        ))}
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber/15 px-2 py-0.5 font-mono text-[10px] text-amber">
          p.{12 + (t % 4)}
        </div>
      </div>
    );
  }
  if (tone === "blue") {
    return (
      <div className="space-y-1.5 rounded-lg border border-hairline bg-background/50 p-3">
        {[0, 1, 2, 3].map((r) => (
          <div
            key={r}
            className="h-2 rounded-full bg-info/60 transition-all duration-500"
            style={{
              width: r <= t % 4 ? `${80 - r * 14}%` : "20%",
              opacity: r <= t % 4 ? 0.9 : 0.25,
            }}
          />
        ))}
      </div>
    );
  }
  if (tone === "coral") {
    return (
      <div className="rounded-lg border border-hairline bg-background/50 p-3">
        <div className="relative h-1.5 rounded-full bg-white/10">
          <div
            className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-coral shadow-[0_0_10px_rgba(255,99,99,0.7)] transition-[left] duration-1000"
            style={{ left: `${(t / 5) * 88}%` }}
          />
        </div>
        <div className="mt-2 font-mono text-[10px] text-fg-tertiary">
          0{Math.floor(t * 1.2)}:{10 + (t * 7) % 50}
        </div>
      </div>
    );
  }
  // audio — waveform
  return (
    <div className="flex h-12 items-center gap-0.5 rounded-lg border border-hairline bg-background/50 px-3">
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          className="w-1 rounded-full bg-violet/70 transition-all duration-500"
          style={{ height: `${20 + Math.abs(Math.sin((i + t) * 0.9)) * 60}%` }}
        />
      ))}
    </div>
  );
}
