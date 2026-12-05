"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { Kbd } from "@/components/ui/kbd";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Gemini",
  "Ollama",
  "Groq",
  "Mistral",
  "+16 more",
];

const OUTPUT = ["postgres ready", "api ready", "app listening on :3000"];

export function RunItYourWay() {
  return (
    <section data-section="self-host" data-ready="true" id="self-host" className="relative overflow-hidden">
      <ColorField tone="blue" />
      <SectionShell
        label="Run it your way"
        title="Yours to host."
        titleDim="Yours to point at any model."
        copy="One compose file. Bring your own models. Your data never leaves your control."
      >
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className="relative overflow-hidden rounded-[20px] border border-hairline bg-ink p-6">
            <h3 className="text-[15px] font-medium">Self-host in one command.</h3>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-fg-secondary">
              The API, the app and the database — one compose file. No accounts,
              no telemetry.
            </p>
            <TerminalBlock />
          </div>

          <div className="relative overflow-hidden rounded-[20px] border border-hairline bg-ink p-6">
            <h3 className="text-[15px] font-medium">Bring your own models.</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-fg-secondary">
              Keys stay on your machine or server, encrypted at rest.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PROVIDERS.map((p) => (
                <span
                  key={p}
                  className="rounded-full border border-hairline px-2.5 py-1 text-[11px] text-ash"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </SectionShell>
    </section>
  );
}

function TerminalBlock() {
  const reduced = usePrefersReducedMotion();
  const [copied, setCopied] = useState(false);
  const [typed, setTyped] = useState(reduced ? "docker compose up -d" : "");
  const [outLines, setOutLines] = useState(reduced ? OUTPUT.length : 0);
  const cmd = "docker compose up -d";

  useEffect(() => {
    if (reduced) return;
    let i = 0;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const type = () => {
      if (cancelled) return;
      i++;
      setTyped(cmd.slice(0, i));
      if (i < cmd.length) timers.push(setTimeout(type, 55));
      else {
        OUTPUT.forEach((_, n) =>
          timers.push(setTimeout(() => setOutLines(n + 1), 500 + n * 450))
        );
        timers.push(
          setTimeout(() => {
            setTyped("");
            setOutLines(0);
            i = 0;
            timers.push(setTimeout(type, 900));
          }, 500 + OUTPUT.length * 450 + 2200)
        );
      }
    };
    timers.push(setTimeout(type, 600));
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [reduced]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-hairline bg-background">
      <div className="flex items-center gap-2 border-b border-hairline px-3 py-2">
        <Terminal className="size-3.5 text-fg-tertiary" />
        <span className="font-mono text-[11px] text-fg-tertiary">bash</span>
        <button
          onClick={copy}
          className="ml-auto inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 font-mono text-[10px] text-fg-tertiary hover:text-foreground"
        >
          {copied ? <Check className="size-3 text-[var(--ok)]" /> : <Copy className="size-3" />}
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <div className="space-y-1 px-4 py-3 font-mono text-[13px]">
        <div className="flex items-center gap-2">
          <span className="text-coral">$</span>
          <span className="text-foreground">{typed}</span>
          {typed.length < cmd.length && (
            <span className="inline-block h-3.5 w-1.5 animate-pulse bg-coral" />
          )}
          {typed.length >= cmd.length && <Kbd className="ml-1">⏎</Kbd>}
        </div>
        {OUTPUT.slice(0, outLines).map((l) => (
          <div key={l} className="flex items-center gap-2 text-[12px] text-fg-tertiary">
            <Check className="size-3 text-[var(--ok)]" />
            {l}
          </div>
        ))}
      </div>
    </div>
  );
}
