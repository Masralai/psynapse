"use client";

import { useState } from "react";
import {
  FileUp,
  Globe,
  Youtube,
  Mic,
  Cpu,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { PillTabs } from "@/components/common/PillTabs";
import { cn } from "@/lib/utils";

type Tone = "amber" | "blue" | "coral" | "violet" | "teal" | "green";

/**
 * Only capabilities that actually ship. Reranking and export were previously
 * listed here but neither exists — reranking is explicitly out of scope
 * (psynapse/ai/provider_registry.py) and there is no export endpoint.
 */
const CATEGORIES = [
  { value: "loaders", label: "Loaders" },
  { value: "models", label: "Models" },
];

const EXTENSIONS: Record<
  string,
  { icon: LucideIcon; name: string; desc: string; tone: Tone; art: "scan" | "wave" | "grid" }[]
> = {
  loaders: [
    { icon: FileUp, name: "PDF loader", desc: "Page-anchored text and layout.", tone: "amber", art: "scan" },
    { icon: Globe, name: "Web scraper", desc: "Headings and structure kept.", tone: "blue", art: "grid" },
    { icon: Youtube, name: "YouTube", desc: "Timestamped transcripts.", tone: "coral", art: "wave" },
    { icon: Mic, name: "Audio", desc: "Speech to searchable text.", tone: "violet", art: "wave" },
  ],
  models: [
    { icon: Cpu, name: "OpenAI", desc: "Chat and embeddings.", tone: "green", art: "grid" },
    { icon: Cpu, name: "Anthropic", desc: "Long-context reasoning.", tone: "amber", art: "grid" },
    { icon: Cpu, name: "Ollama", desc: "Fully local models.", tone: "violet", art: "scan" },
    { icon: Cpu, name: "22 providers", desc: "Any OpenAI-compatible endpoint.", tone: "blue", art: "scan" },
  ],
};

/** Saturated per-card atmospheres, as in the reference's extension carousel. */
const TONE: Record<Tone, { core: string; glow: string; accent: string }> = {
  amber: { core: "rgba(255,197,49,0.20)", glow: "rgba(255,197,49,0.10)", accent: "#FFC531" },
  blue: { core: "rgba(86,194,255,0.20)", glow: "rgba(86,194,255,0.10)", accent: "#56C2FF" },
  coral: { core: "rgba(255,99,99,0.20)", glow: "rgba(255,99,99,0.10)", accent: "#FF6363" },
  violet: { core: "rgba(184,146,255,0.20)", glow: "rgba(184,146,255,0.10)", accent: "#B892FF" },
  teal: { core: "rgba(89,212,153,0.20)", glow: "rgba(89,212,153,0.10)", accent: "#59D499" },
  green: { core: "rgba(89,212,153,0.20)", glow: "rgba(89,212,153,0.10)", accent: "#59D499" },
};

export function ExtensionsGallery() {
  const [cat, setCat] = useState("loaders");
  const items = EXTENSIONS[cat];

  return (
    <section data-section="plugins" data-ready="true" className="relative overflow-hidden">
      <ColorField tone="violet" intensity={0.5} />
      <SectionShell
        label="Loaders and models"
        title="There's a loader"
        titleDim="for that."
        copy="Loaders bring a source type in. Models decide what answers."
        align="center"
      >
        <div className="mb-10 flex justify-center">
          <PillTabs items={CATEGORIES} value={cat} onValueChange={setCat} />
        </div>

        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-background to-transparent"
          />
          <div className="scrollbar-none flex gap-5 overflow-x-auto pb-6 [scrollbar-width:none]">
            {items.map((e) => (
              <PluginCard key={e.name} item={e} />
            ))}
            <a
              href="https://github.com/masralai/psynapse/tree/main/docs"
              className="flex w-[264px] shrink-0 flex-col items-start justify-center rounded-[20px] border border-dashed border-hairline-strong bg-transparent p-6 text-fg-secondary transition-colors hover:bg-white/[0.02] hover:text-foreground"
            >
              <ArrowRight className="mb-3 size-5" />
              <span className="text-[13px] font-medium">Read the docs</span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-tertiary">
                configuration reference
              </span>
            </a>
          </div>
        </div>
      </SectionShell>
    </section>
  );
}

function PluginCard({
  item,
}: {
  item: (typeof EXTENSIONS)["loaders"][number];
}) {
  const tone = TONE[item.tone];
  return (
    <div
      className="relative w-[264px] shrink-0 overflow-hidden rounded-[20px] border border-hairline p-6"
      style={{
        background: `radial-gradient(120% 90% at 50% 115%, ${tone.core}, transparent 62%), #0b0c0e`,
      }}
    >
      {/* colour atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-10 -z-10 blur-3xl"
        style={{ background: `radial-gradient(circle at 50% 80%, ${tone.glow}, transparent 70%)` }}
      />

      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-[8px] border border-white/10 bg-black/40">
          <item.icon className="size-4" style={{ color: tone.accent }} />
        </span>
        <span className="text-[12px] text-ash">{item.name}</span>
      </div>

      <p className="mb-4 text-[13px] leading-relaxed text-foreground/90">{item.desc}</p>
      <div aria-hidden className="mb-4 h-px w-full bg-white/[0.07]" />

      <Preview art={item.art} tone={tone} />
    </div>
  );
}

/** Small live-feeling preview, as the reference gives each card its own demo. */
function Preview({
  art,
  tone,
}: {
  art: "scan" | "wave" | "grid";
  tone: (typeof TONE)["amber"];
}) {
  if (art === "wave") {
    return (
      <div className="flex h-11 items-center gap-[3px]">
        {Array.from({ length: 26 }).map((_, i) => (
          <span
            key={i}
            className="w-full rounded-full"
            style={{
              height: `${(22 + Math.abs(Math.sin(i * 0.7)) * 78).toFixed(1)}%`,
              background: tone.accent,
              opacity: 0.35 + Math.abs(Math.cos(i * 0.5)) * 0.5,
            }}
          />
        ))}
      </div>
    );
  }
  if (art === "grid") {
    return (
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 15 }).map((_, i) => (
          <span
            key={i}
            className="h-2 rounded-[2px]"
            style={{
              background: i % 4 === 0 ? tone.accent : "rgba(255,255,255,0.10)",
              opacity: i % 4 === 0 ? 0.75 : 1,
            }}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      {[0, 1, 2, 3].map((r) => (
        <div key={r} className="flex items-center gap-1.5">
          <span
            className={cn("h-2 rounded-full")}
            style={{
              width: `${72 - r * 11}%`,
              background: r === 1 ? tone.accent : "rgba(255,255,255,0.10)",
            }}
          />
          {r === 1 && (
            <span
              className="rounded-[3px] px-1 font-mono text-[8px] leading-[14px]"
              style={{ background: tone.accent, color: "#0b0c0e" }}
            >
              p.14
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
