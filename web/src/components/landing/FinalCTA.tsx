"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Github } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { KeyboardGraphic } from "@/components/atmosphere/KeyboardGraphic";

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
      className="relative overflow-hidden px-6 pb-0 pt-32"
    >
      {/* coral ribbon rising from the bottom edge */}
      <RisingRibbon near={near} />

      <div className="relative mx-auto max-w-4xl text-center">
        <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
          Take the short way.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-fg-secondary">
          Clone it, run it, make it yours. The whole stack is open source.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <MagneticButton>
            <a
              href="https://github.com/masralai/psynapse"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:opacity-90"
            >
              <Github className="size-4" />
              Clone the repo
            </a>
          </MagneticButton>
          <div className="inline-flex max-w-full items-center gap-3 rounded-full border border-hairline bg-surface-raised/60 px-4 py-2.5 font-mono text-[12px] backdrop-blur">
            <span className="text-coral">$</span>
            <span className="truncate text-fg-secondary">{clone}</span>
            <button
              onClick={copy}
              aria-label="Copy clone command"
              className="shrink-0 text-fg-tertiary hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3.5 text-[var(--ok)]" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* keyboard that lights as you near the section */}
      <div className="relative mx-auto mt-16 max-w-4xl">
        <KeyboardGraphic
          litKeys={near ? new Set(["2-3", "2-4", "3-5", "3-6"]) : undefined}
          opacity={near ? 0.16 : 0.06}
        />
      </div>
    </section>
  );
}

function RisingRibbon({ near }: { near: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] overflow-hidden"
    >
      <div
        className="absolute inset-x-0 bottom-0 h-full transition-opacity duration-1000"
        style={{
          opacity: near ? 1 : 0.5,
          background:
            "radial-gradient(120% 90% at 50% 100%, rgba(255,99,99,0.42), rgba(176,38,140,0.18) 45%, transparent 70%)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            "repeating-linear-gradient(58deg, rgba(255,99,99,0.10) 0px, rgba(255,99,99,0.10) 44px, transparent 44px, transparent 130px)",
          maskImage: "linear-gradient(to top, black, transparent)",
          WebkitMaskImage: "linear-gradient(to top, black, transparent)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.2] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
