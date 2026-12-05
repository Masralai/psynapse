"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Particles } from "@/components/atmosphere/Particles";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface HeroProps {
  mockup: React.ReactNode;
}

/**
 * Hero, matched to the Raycast reference (page 1):
 * full-bleed ribbons behind a small centred stack — headline (~31px measured),
 * one-line subhead, white CTA, two mono microcopy lines, announcement pill.
 */
export function Hero({ mockup }: HeroProps) {
  return (
    <section
      data-section="hero"
      data-ready="true"
      className="relative overflow-hidden pb-10 pt-44"
    >
      
      <Particles count={70} className="-z-[4]" />

      <div className="relative mx-auto max-w-2xl px-6 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.slow, ease: ease.out }}
          className="text-balance text-[31px] font-semibold leading-[1.15] tracking-[0.004em] sm:text-[31px]"
        >
          Your sources. Your answers.
          <br />
          <span className="text-foreground">Cited.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.base, ease: ease.out, delay: 0.15 }}
          className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-fg-secondary"
        >
          Upload PDFs, docs, links and audio. Ask anything, and get answers you
          can check against the source.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.out, delay: 0.25 }}
          className="mt-6 flex flex-col items-center gap-3"
        >
          <MagneticButton>
            <Link
              href="/notebooks"
              className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-mist px-4 text-[13px] font-medium text-iron shadow-[0_7px_3px_rgba(0,0,0,0.03),0_4px_4px_rgba(0,0,0,0.25)] transition-colors hover:bg-white"
            >
              Open notebooks
            </Link>
          </MagneticButton>

          

          
        </motion.div>
      </div>

      {/* product window emerging from the lower ribbons */}
      <div className="relative mx-auto mt-16 max-w-5xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 50, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: duration.cinematic, ease: ease.out, delay: 0.4 }}
          className="relative"
        >
          {mockup}
        </motion.div>
      </div>

      {/* two-tone heading that closes the hero (reference page 1 bottom) */}
      <div className="relative mx-auto mt-20 max-w-xl px-6 text-center">
        <h2 className={cn("text-[27px] font-normal leading-[1.15]")}>
          Ask across everything you own.
        </h2>
        <p className="mt-1 text-[13px] text-fg-tertiary">
          One workspace, every source type.
        </p>
      </div>
    </section>
  );
}
