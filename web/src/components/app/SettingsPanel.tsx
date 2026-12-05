"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  KeyRound,
  Cpu,
  Boxes,
  Scissors,
  HardDrive,
  Eye,
  EyeOff,
  Check,
  ShieldCheck,
} from "lucide-react";
import { useSettings } from "@/lib/hooks/use-workspace";
import { saveSettings } from "@/lib/api/endpoints";
import type { Settings } from "@/lib/types";
import { appMotion } from "@/lib/motion";
import { mockModels } from "@/lib/mock/data";
import { cn } from "@/lib/utils";

const PROVIDERS = ["OpenAI", "Anthropic", "Gemini", "Ollama"];

export function SettingsPanel({ embedded = false }: { embedded?: boolean }) {
  const { data } = useSettings();
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const [form, setForm] = useState<Settings>(
    data ?? {
      provider: "OpenAI",
      chatModel: "gpt-4o",
      embeddingModel: "text-embedding-3-large",
      apiKey: "",
      chunkSize: 800,
      chunkOverlap: 120,
      storageLocation: "~/.psynapse/data",
    }
  );

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSave = async () => {
    await saveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={appMotion.ui}
      className={cn(
        "space-y-3",
        embedded ? "mx-auto max-w-2xl" : "mx-auto max-w-2xl p-5"
      )}
    >
      {!embedded && (
        <div className="mb-5">
          <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-1 text-[13px] text-fg-tertiary">
            Everything stays on your machine. No accounts, no telemetry.
          </p>
        </div>
      )}

      <Section icon={Cpu} title="Model provider" hint="Where answers come from">
        <div className="flex flex-wrap gap-2">
          {PROVIDERS.map((p) => (
            <Pill
              key={p}
              active={form.provider === p}
              onClick={() => set("provider", p)}
            >
              {p}
            </Pill>
          ))}
        </div>
        <Field label="Chat model">
          <select
            value={form.chatModel}
            onChange={(e) => set("chatModel", e.target.value)}
            className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 text-[13px] text-foreground focus:border-hairline-strong focus:outline-none"
          >
            {mockModels.map((m) => (
              <option key={m.id} value={m.id} className="bg-popover">
                {m.label} · {m.provider}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section icon={KeyRound} title="API key" hint="Stored locally, never sent anywhere">
        <div className="flex items-center gap-2 rounded-md border border-hairline bg-background/60 px-3 py-2">
          <input
            type={showKey ? "text" : "password"}
            value={form.apiKey}
            onChange={(e) => set("apiKey", e.target.value)}
            placeholder="sk-…"
            className="w-full bg-transparent font-mono text-[13px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
          />
          <button
            onClick={() => setShowKey((v) => !v)}
            className="text-fg-tertiary hover:text-foreground"
            aria-label={showKey ? "Hide key" : "Show key"}
          >
            {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Section>

      <Section icon={Boxes} title="Embedding model" hint="Used to index your sources">
        <Field label="Model">
          <input
            value={form.embeddingModel}
            onChange={(e) => set("embeddingModel", e.target.value)}
            className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground focus:border-hairline-strong focus:outline-none"
          />
        </Field>
      </Section>

      <Section icon={Scissors} title="Chunking" hint="How sources are split for retrieval">
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Chunk size · ${form.chunkSize}`}>
            <input
              type="range"
              min={200}
              max={2000}
              step={50}
              value={form.chunkSize}
              onChange={(e) => set("chunkSize", Number(e.target.value))}
              className="w-full accent-[var(--foreground)]"
            />
          </Field>
          <Field label={`Overlap · ${form.chunkOverlap}`}>
            <input
              type="range"
              min={0}
              max={400}
              step={10}
              value={form.chunkOverlap}
              onChange={(e) => set("chunkOverlap", Number(e.target.value))}
              className="w-full accent-[var(--foreground)]"
            />
          </Field>
        </div>
      </Section>

      <Section icon={HardDrive} title="Storage" hint="Where indexes live on disk">
        <input
          value={form.storageLocation}
          onChange={(e) => set("storageLocation", e.target.value)}
          className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground focus:border-hairline-strong focus:outline-none"
        />
      </Section>

      <div className="flex items-center justify-between pt-2">
        <span className="flex items-center gap-1.5 text-[12px] text-fg-tertiary">
          <ShieldCheck className="size-3.5" />
          Local single-user workspace
        </span>
        <button
          onClick={onSave}
          className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[13px] font-medium text-background hover:opacity-90"
        >
          {saved ? <Check className="size-4 text-background" /> : null}
          {saved ? "Saved" : "Save changes"}
        </button>
      </div>
    </motion.div>
  );
}

function Section({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ElementType;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-card border border-hairline bg-card/50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-md border border-hairline bg-background/50">
          <Icon className="size-3.5 text-fg-secondary" />
        </span>
        <div>
          <div className="text-[13px] font-medium">{title}</div>
          <div className="font-mono text-[10px] text-fg-tertiary">{hint}</div>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
        {label}
      </span>
      {children}
    </label>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
        active
          ? "border-coral/50 bg-coral-tint text-coral"
          : "border-hairline text-fg-secondary hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
