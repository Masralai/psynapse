"use client";

import { useState } from "react";
import {
  FileUp,
  Globe,
  Youtube,
  Mic,
  Cpu,
  Filter,
  ArrowDownUp,
  Download,
  FileJson,
  NotebookPen,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { PillTabs } from "@/components/common/PillTabs";
import { cn } from "@/lib/utils";

type Tone = "amber" | "blue" | "coral" | "violet" | "teal" | "green";

const CATEGORIES = [
  { value: "loaders", label: "Loaders" },
  { value: "models", label: "Models" },
  { value: "rerankers", label: "Rerankers" },
  { value: "exporters", label: "Exporters" },
];

const EXTENSIONS: Record<
  string,
  { icon: LucideIcon; name: string; desc: string; tone: Tone }[]
> = {
  loaders: [
    { icon: FileUp, name: "PDF loader", desc: "Page-anchored text and layout.", tone: "amber" },
    { icon: Globe, name: "Web scraper", desc: "Headings and structure kept.", tone: "blue" },
    { icon: Youtube, name: "YouTube", desc: "Timestamped transcripts.", tone: "coral" },
    { icon: Mic, name: "Audio", desc: "Speech to searchable text.", tone: "violet" },
  ],
  models: [
    { icon: Cpu, name: "OpenAI", desc: "Chat and embeddings.", tone: "green" },
    { icon: Cpu, name: "Anthropic", desc: "Long-context reasoning.", tone: "amber" },
    { icon: Cpu, name: "Ollama", desc: "Fully local models.", tone: "violet" },
  ],
  rerankers: [
    { icon: Filter, name: "Cross-encoder", desc: "Sharper top-k relevance.", tone: "blue" },
    { icon: ArrowDownUp, name: "MMR", desc: "Diverse, non-redundant hits.", tone: "teal" },
  ],
  exporters: [
    { icon: Download, name: "Markdown", desc: "Portable, cited notes.", tone: "green" },
    { icon: FileJson, name: "JSON", desc: "Structured exports.", tone: "amber" },
    { icon: NotebookPen, name: "Notion", desc: "Push notes to a page.", tone: "violet" },
  ],
};

const TONE: Record<Tone, string> = {
  amber: "rgba(255,197,49,0.16)",
  blue: "rgba(86,194,255,0.16)",
  coral: "rgba(255,99,99,0.16)",
  violet: "rgba(184,146,255,0.16)",
  teal: "rgba(89,212,153,0.14)",
  green: "rgba(89,212,153,0.16)",
};

export function ExtensionsGallery() {
  const [cat, setCat] = useState("loaders");
  const items = EXTENSIONS[cat];

  return (
    <section className="relative overflow-hidden">
      <ColorField tone="violet" intensity={0.5} />
      <SectionShell
        label="Extensions"
        title="There's a plugin"
        titleDim="for that."
        copy="Swap loaders, models, rerankers and exporters without touching the core."
        align="center"
      >
        <div className="mb-8 flex justify-center">
          <PillTabs items={CATEGORIES} value={cat} onValueChange={setCat} />
        </div>

        <div className="scrollbar-none flex gap-4 overflow-x-auto pb-4">
          {items.map((e) => (
            <div
              key={e.name}
              className="relative w-[240px] shrink-0 overflow-hidden rounded-card border border-hairline bg-card/60 p-5 glass-top"
            >
              <div
                aria-hidden
                className="absolute -inset-6 -z-10 blur-2xl"
                style={{ background: `radial-gradient(circle at 30% 0%, ${TONE[e.tone]}, transparent 65%)` }}
              />
              <span className="mb-4 grid size-9 place-items-center rounded-lg border border-hairline bg-background/50">
                <e.icon className="size-4 text-foreground/80" />
              </span>
              <div className="text-[14px] font-medium">{e.name}</div>
              <p className="mt-1 text-[12px] text-fg-tertiary">{e.desc}</p>
              <MiniPreview tone={e.tone} />
            </div>
          ))}
          <a
            href="#docs"
            className="flex w-[240px] shrink-0 flex-col items-start justify-center rounded-card border border-dashed border-hairline-strong bg-transparent p-5 text-fg-secondary transition-colors hover:bg-white/[0.02] hover:text-foreground"
          >
            <ArrowRight className="mb-3 size-5" />
            <span className="text-[14px] font-medium">Browse the plugin docs</span>
            <span className="mt-1 font-mono text-[11px] text-fg-tertiary">
              write your own
            </span>
          </a>
        </div>
      </SectionShell>
    </section>
  );
}

function MiniPreview({ tone }: { tone: Tone }) {
  return (
    <div className="mt-4 flex h-8 items-end gap-1 rounded-md border border-hairline bg-background/50 px-2 pb-1.5">
      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          className={cn("w-full rounded-sm")}
          style={{
            height: `${20 + Math.abs(Math.sin(i * 0.8)) * 70}%`,
            background: TONE[tone],
          }}
        />
      ))}
    </div>
  );
}
