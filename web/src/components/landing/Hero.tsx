"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Github, ArrowRight, ChevronDown } from "lucide-react";
import { HeroShader } from "./HeroShader";
import { Particles } from "@/components/atmosphere/Particles";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface HeroProps {
  mockup: React.ReactNode;
}

export function Hero({ mockup }: HeroProps) {
  return (
    <section className="relative overflow-hidden pb-24 pt-36">
      <HeroShader />
      <Particles count={70} className="-z-[4]" />

      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-raised/50 px-3 py-1 font-mono text-[11px] text-fg-secondary backdrop-blur"
        >
          <span className="size-1.5 rounded-full bg-[var(--ok)]" />
          Open source · Self-hostable
        </motion.div>

        <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">
          <Line delay={0.1}>Your sources.</Line>
          <Line delay={0.22}>Your answers.</Line>
          <Line delay={0.34} className="relative inline-block text-coral">
            <span className="bg-gradient-to-b from-white via-coral to-coral bg-clip-text text-transparent">
              Cited.
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 text-coral opacity-60 blur-2xl motion-safe:animate-[glowPulse_3.6s_ease-in-out_infinite]"
            >
              Cited.
            </span>
          </Line>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.out, delay: 0.5 }}
          className="mx-auto mt-6 max-w-xl text-pretty text-base text-fg-secondary sm:text-lg"
        >
          Upload PDFs, docs, links and audio. Ask anything. Get answers you can
          verify — down to the passage.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.out, delay: 0.62 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <MagneticButton>
            <Link
              href="/notebook/demo"
              className="group sheen relative inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background shadow-[0_0_30px_rgba(255,255,255,0.12)] transition-opacity hover:opacity-95"
            >
              Get started
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </MagneticButton>
          <MagneticButton>
            <Link
              href="https://github.com/masralai/psynapse"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-surface-raised/50 px-5 py-2.5 text-sm font-medium text-fg-secondary backdrop-blur transition-colors hover:bg-white/5 hover:text-foreground"
            >
              <Github className="size-4" />
              View on GitHub
            </Link>
          </MagneticButton>
        </motion.div>
      </div>

      {/* product mockup pulled up, overlapping the lower ribbons */}
      <div className="relative mx-auto -mt-2 max-w-5xl px-6 sm:-mt-8">
        <motion.div
          initial={{ opacity: 0, y: 70, filter: "blur(14px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: duration.slow, ease: ease.out, delay: 0.7 }}
          className="relative"
        >
          {/* floor glow beneath the mockup */}
          <div
            aria-hidden
            className="absolute -inset-x-10 -bottom-10 top-1/3 -z-10 rounded-[40px] bg-coral/20 blur-[80px]"
          />
          {mockup}
          {/* faint reflection */}
          <div
            aria-hidden
            className="mx-auto mt-1 h-16 w-[86%] rounded-[50%] bg-coral/10 blur-2xl"
          />
        </motion.div>
      </div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
        className="relative mt-14 flex justify-center"
      >
        <span className="flex flex-col items-center gap-1"><ChevronDown className="size-4 text-fg-tertiary motion-safe:animate-[scrollCue_2.2s_ease-in-out_infinite]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-tertiary">
            Scroll
          </span>
        </span>
      </motion.div>
    </section>
  );
}

function Line({
  children,
  delay,
  className,
}: {
  children: React.ReactNode;
  delay: number;
  className?: string;
}) {
  return (
    <span className="block overflow-hidden">
      <motion.span
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: duration.slow, ease: ease.out, delay }}
        className={cn("block", className)}
      >
        {children}
      </motion.span>
    </span>
  );
}
