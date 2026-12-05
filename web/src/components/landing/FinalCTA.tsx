"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Github } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function FinalCTA() {
  const [copied, setCopied] = useState(false);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const clone = "git clone https://github.com/masralai/psynapse.git";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setNear(e.isIntersecting),
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(clone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <section
      ref={ref}
      data-section="closing"
      data-ready="true"
      className="relative overflow-hidden px-6 pb-0 pt-32 mb-24"
    >



      <div className="relative mx-auto max-w-4xl text-center">
        <h2 className="text-balance text-[27px] font-normal leading-[1.15] tracking-[0.004em]">
          Take the short way.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-fg-secondary">
          Clone it, run it, make it yours. The whole stack is open source.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton>
            <a
              href="https://github.com/masralai/psynapse"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-mist px-4 text-[13px] font-medium text-iron transition-colors hover:bg-white"
            >
              <Github className="size-4" />
              Clone the repo
            </a>
          </MagneticButton>
          <div className="inline-flex max-w-full items-center gap-3 rounded-[8px] border border-hairline bg-obsidian px-3 py-2 font-mono text-[11px]">
            <span className="text-coral">$</span>
            <span className="truncate text-fg-secondary">{clone}</span>
            <button
              onClick={copy}
              aria-label="Copy clone command"
              className="shrink-0 text-fg-tertiary hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3.5 text-ok" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* keyboard that lights as you near the section */}
      
    </section>
  );
}
