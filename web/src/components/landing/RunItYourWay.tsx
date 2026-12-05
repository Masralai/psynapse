"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { FigFrame } from "@/components/common/FigFrame";
import { DrawInSVG, DrawStroke } from "@/components/motion/DrawInSVG";
import { Kbd } from "@/components/ui/kbd";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const PROVIDERS = ["OpenAI", "Anthropic", "Gemini", "Ollama"];

const OUTPUT = ["postgres ready", "api ready", "app listening on :3000"];

export function RunItYourWay() {
  return (
    <section id="self-host" className="relative overflow-hidden">
      <ColorField tone="blue" />
      <SectionShell
        label="Run it your way"
        title="Yours to host."
        titleDim="Yours to point at any model."
        copy="One compose file. Bring your own models. Your data never leaves your control."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          <FigFrame label="FIG_01" caption="self-host in one command" className="lg:col-span-2">
            <div className="grid gap-6 md:grid-cols-[1fr_230px] md:items-center">
              <div>
                <h3 className="text-lg font-medium">Self-host in one command.</h3>
                <p className="mt-1.5 text-sm text-fg-secondary">
                  Postgres, the API and the app — one compose file. No accounts, no
                  telemetry.
                </p>
                <TerminalBlock />
              </div>
              <ServerIllustration />
            </div>
          </FigFrame>

          <FigFrame label="FIG_02" caption="bring your own models">
            <h3 className="text-lg font-medium">Bring your own models.</h3>
            <p className="mt-1.5 text-sm text-fg-secondary">
              Keys stay on your machine or server.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PROVIDERS.map((p) => (
                <span
                  key={p}
                  className="rounded-full border border-hairline bg-background/60 px-3 py-1 text-[12px] text-fg-secondary"
                >
                  {p}
                </span>
              ))}
            </div>
            <div className="mt-5">
              <CartridgeIllustration />
            </div>
          </FigFrame>

          <FigFrame label="FIG_03" caption="local-first by default" className="lg:col-span-3">
            <div className="grid gap-6 md:grid-cols-[260px_1fr] md:items-center">
              <VaultIllustration />
              <div>
                <h3 className="text-lg font-medium">Local-first.</h3>
                <p className="mt-1.5 max-w-xl text-sm text-fg-secondary">
                  Your data, indexes and embeddings live under your control. Export
                  everything, delete everything — no lock-in, no egress.
                </p>
              </div>
            </div>
          </FigFrame>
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

function ServerIllustration() {
  return (
    <DrawInSVG viewBox="0 0 220 180" className="h-44 w-full text-illus" float>
      <DrawStroke d="M40 60 L150 60 L150 150 L40 150 Z" delay={0} />
      <DrawStroke d="M40 60 L70 38 L180 38 L150 60" delay={0.15} />
      <DrawStroke d="M150 60 L180 38 L180 128 L150 150" delay={0.25} />
      <DrawStroke d="M54 78 L136 78" delay={0.4} />
      <DrawStroke d="M54 94 L136 94" delay={0.5} />
      <DrawStroke d="M54 110 L136 110" delay={0.6} />
      <DrawStroke d="M54 126 L110 126" delay={0.7} />
      <rect x="120" y="120" width="14" height="14" rx="2" className="fill-illus/80" />
    </DrawInSVG>
  );
}

function CartridgeIllustration() {
  return (
    <DrawInSVG viewBox="0 0 220 110" className="h-24 w-full text-illus">
      <DrawStroke d="M30 55 L110 55" delay={0} />
      <DrawStroke d="M20 40 L20 70 Q20 80 30 80 L100 80 Q110 80 110 70 L110 55" delay={0.15} />
      {[0, 1, 2].map((i) => (
        <DrawStroke
          key={i}
          d={`M${128 + i * 26} 35 L${144 + i * 26} 35 L${144 + i * 26} 75 L${128 + i * 26} 75 Z`}
          delay={0.25 + i * 0.15}
        />
      ))}
      <rect x="132" y="45" width="10" height="6" rx="1" className="fill-illus/80" />
    </DrawInSVG>
  );
}

function VaultIllustration() {
  return (
    <DrawInSVG viewBox="0 0 220 160" className="h-40 w-full text-illus" float>
      <DrawStroke d="M50 55 L110 25 L170 55 L170 115 L110 145 L50 115 Z" delay={0} />
      <DrawStroke d="M50 55 L110 85 L170 55" delay={0.15} />
      <DrawStroke d="M110 85 L110 145" delay={0.25} />
      <DrawStroke d="M90 70 L90 88" delay={0.35} />
      <DrawStroke d="M130 70 L130 88" delay={0.4} />
      <circle cx="110" cy="105" r="14" className="stroke-current" fill="none" strokeWidth="1.25" />
      <circle cx="110" cy="105" r="4" className="fill-illus/80" stroke="none" />
    </DrawInSVG>
  );
}
