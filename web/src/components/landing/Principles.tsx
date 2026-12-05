"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Zap, Keyboard, HardDrive, GitFork, type LucideIcon } from "lucide-react";
import { ColorField } from "@/components/atmosphere/ColorField";
import { KeyboardGraphic } from "@/components/atmosphere/KeyboardGraphic";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const TILES: {
  id: string;
  icon: LucideIcon;
  title: string;
  body: string;
  keys: string[];
}[] = [
  { id: "fast", icon: Zap, title: "Fast.", body: "Retrieval in milliseconds.", keys: ["1-1", "1-2"] },
  { id: "kbd", icon: Keyboard, title: "Keyboard-first.", body: "Every action, one keystroke.", keys: ["2-3", "2-4"] },
  { id: "local", icon: HardDrive, title: "Local-first.", body: "Your data stays home.", keys: ["2-6", "2-7"] },
  { id: "open", icon: GitFork, title: "Open.", body: "Fork it, extend it, self-host it.", keys: ["3-3", "3-4"] },
];

/**
 * Keyboard principles, matched to reference page 3: a large dim keyboard
 * fills the section and four glass tiles sit over specific keys. Keys near a
 * tile brighten as it comes into view.
 */
export function Principles() {
  const reduced = usePrefersReducedMotion();
  const [lit, setLit] = useState(reduced ? 4 : 0);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setLit((l) => (l + 1) % (TILES.length + 1)), 1600);
    return () => clearInterval(id);
  }, [reduced]);

  const litKeys = new Set(TILES.slice(0, lit).flatMap((t) => t.keys));

  return (
    <section
      data-section="principles"
      data-ready="true"
      className="relative overflow-hidden py-28"
    >
      <ColorField tone="neutral" intensity={0.6} />

      {/* the keyboard fills the section, dimly, behind the tiles */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-[1] h-[72%] overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, transparent, black 35%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 35%)",
        }}
      >
        <KeyboardGraphic
          className="absolute inset-x-0 top-6"
          litKeys={litKeys}
          opacity={0.22}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-6">
        {/* left column: heading + action, as in the reference */}
        <div className="mb-14 max-w-md">
          <h2 className="text-[27px] font-normal leading-[1.15] tracking-[0.004em]">
            It&apos;s not about saving time.
            <br />
            <span className="text-fg-tertiary">
              It&apos;s about never wasting it.
            </span>
          </h2>
          <a
            href="/notebooks"
            className="mt-6 inline-flex h-9 items-center gap-2 rounded-[8px] bg-mist px-4 text-[13px] font-medium text-iron transition-colors hover:bg-white"
          >
            Get started
          </a>
        </div>

        {/* tiles over the keys */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TILES.map((t, i) => {
            const on = i < lit;
            return (
              <motion.div
                key={t.id}
                animate={{ y: on ? -3 : 0, opacity: on ? 1 : 0.72 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "relative overflow-hidden rounded-[16px] border p-5 backdrop-blur-sm transition-colors",
                  on ? "border-coral/30" : "border-hairline"
                )}
                style={{
                  background: on
                    ? "linear-gradient(180deg, rgba(255,99,99,0.07), rgba(11,12,14,0.75))"
                    : "linear-gradient(180deg, rgba(255,255,255,0.03), rgba(11,12,14,0.75))",
                }}
              >
                <t.icon
                  className={cn("mb-4 size-[18px]", on ? "text-coral" : "text-fg-tertiary")}
                />
                <div className="text-[13px] font-medium text-foreground">{t.title}</div>
                <div className="mt-1 text-[12px] leading-relaxed text-fg-tertiary">
                  {t.body}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
