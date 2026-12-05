"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Zap, Keyboard, HardDrive, GitFork, type LucideIcon } from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { KeyboardGraphic } from "@/components/atmosphere/KeyboardGraphic";
import { Kbd } from "@/components/ui/kbd";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const TILES: {
  id: string;
  icon: LucideIcon;
  title: string;
  body: string;
  keys: string[];
}[] = [
  { id: "fast", icon: Zap, title: "Fast", body: "Retrieval in milliseconds.", keys: ["1-1", "1-2"] },
  { id: "kbd", icon: Keyboard, title: "Keyboard-first", body: "Every action, one keystroke.", keys: ["2-3", "2-4"] },
  { id: "local", icon: HardDrive, title: "Local-first", body: "Your data stays home.", keys: ["2-6", "2-7"] },
  { id: "open", icon: GitFork, title: "Open", body: "Fork it, extend it, self-host it.", keys: ["3-3", "3-4"] },
];

export function Principles() {
  const reduced = usePrefersReducedMotion();
  const [lit, setLit] = useState(reduced ? 3 : 0);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setLit((l) => (l + 1) % (TILES.length + 1)), 1100);
    return () => clearInterval(id);
  }, [reduced]);

  const litKeys = new Set(TILES.slice(0, lit).flatMap((t) => t.keys));

  return (
    <section className="relative overflow-hidden">
      <ColorField tone="neutral" intensity={0.6} />
      <SectionShell
        label="Principles"
        title="Fast. Ergonomic."
        titleDim="Personal. Reliable."
        copy="The same values a native tool lives by — applied to research."
        align="center"
      >
        <div className="relative mx-auto max-w-4xl">
          <KeyboardGraphic
            className="absolute inset-x-0 -top-6 -z-[1]"
            litKeys={litKeys}
            opacity={0.08}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TILES.map((t, i) => {
              const on = i < lit;
              return (
                <motion.div
                  key={t.id}
                  animate={{
                    borderColor: on ? "rgba(255,99,99,0.35)" : "rgba(255,255,255,0.07)",
                    y: on ? -3 : 0,
                  }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="relative overflow-hidden rounded-card border bg-card/60 p-5 glass-top"
                >
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500",
                      on ? "opacity-100" : "opacity-0"
                    )}
                    style={{
                      background:
                        "radial-gradient(circle at 50% 0%, rgba(255,99,99,0.14), transparent 70%)",
                    }}
                  />
                  <t.icon className={cn("mb-4 size-5", on ? "text-coral" : "text-fg-tertiary")} />
                  <div className="text-[14px] font-medium">{t.title}</div>
                  <div className="mt-1 text-[12px] leading-relaxed text-fg-tertiary">
                    {t.body}
                  </div>
                  {t.id === "fast" && <LatencyCounter />}
                  {t.id === "kbd" && (
                    <div className="mt-3 flex gap-1">
                      <Kbd>⌘</Kbd>
                      <Kbd>K</Kbd>
                    </div>
                  )}
                  {t.id === "local" && (
                    <div className="mt-3 flex items-center gap-1 font-mono text-[10px] text-fg-tertiary">
                      <HardDrive className="size-3" /> localhost only
                    </div>
                  )}
                  {t.id === "open" && (
                    <div className="mt-3 font-mono text-[10px] text-fg-tertiary">
                      self-hosted
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </SectionShell>
    </section>
  );
}

function LatencyCounter() {
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(reduced ? 42 : 300);
  useEffect(() => {
    if (reduced) return;
    let v = 300;
    const id = setInterval(() => {
      v = Math.max(42, v - 18);
      setN(v);
      if (v <= 42) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [reduced]);
  return (
    <div className="mt-3 font-mono text-[11px] text-fg-secondary tabular">
      {n} <span className="text-fg-tertiary">ms</span>
    </div>
  );
}
