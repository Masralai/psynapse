"use client";

import { ArrowUpRight } from "lucide-react";
import { DrawInSVG, DrawStroke } from "@/components/motion/DrawInSVG";
import { cn } from "@/lib/utils";

const DOCS = "https://github.com/masralai/psynapse/tree/main/docs";

/**
 * Developer grid, matched to reference pages 10-12: a full-width hairline grid
 * with vertical rules at the quarters, FIG_0X labels, and one isometric
 * line-art object per cell with exactly one blue-filled lit element.
 *
 * The reference documents an extension API and store. PSYNAPSE has neither,
 * so the cells describe what the project actually ships: ingestion,
 * retrieval, model providers, self-hosting and the API surface.
 */
const CELLS = [
  {
    fig: "FIG_02",
    title: "Ingestion",
    body: "PDFs, pages, video and audio are parsed, chunked and embedded per notebook.",
    object: "stack" as const,
  },
  {
    fig: "FIG_03",
    title: "Retrieval",
    body: "Vector and full-text search over your own corpus, scoped to the sources you pick.",
    object: "cartridge" as const,
  },
  {
    fig: "FIG_04",
    title: "Any provider",
    body: "22 model providers — hosted or fully local — switched at runtime, keys encrypted.",
    object: "switch" as const,
  },
  {
    fig: "FIG_05",
    title: "Self-hosted",
    body: "One compose file runs the API, the app and the database on your own machine.",
    object: "vault" as const,
  },
];

export function DeveloperGrid() {
  return (
    <section data-section="developers" data-ready="true" className="relative scroll-mt-28">
      {/* FIG_01 — the keystone cell */}
      <div className="relative border-y border-hairline">
        <div aria-hidden className="absolute inset-0 hairline-grid opacity-40" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 right-0 mx-auto hidden max-w-6xl lg:block"
        >
          {[25, 50, 75].map((p) => (
            <span
              key={p}
              aria-hidden
              className="absolute inset-y-0 w-px bg-hairline"
              style={{ left: `${p}%` }}
            />
          ))}
        </div>

        <div className="relative mx-auto max-w-6xl">
          <div className="flex items-center justify-between px-6 py-3">
            <span className="font-mono text-[10px] tracking-[0.14em] text-fg-tertiary">
              FIG_01
            </span>
            <ArrowUpRight className="size-3.5 text-fg-tertiary" />
          </div>

          <div className="grid items-center gap-8 px-6 pb-14 pt-14 lg:grid-cols-[1fr_1fr]">
            <div>
              <h2 className="text-[48px] font-light leading-[1.05] tracking-[0.004em]">
                Build on a
                <br />
                real pipeline.
              </h2>
            </div>
            <div className="lg:pl-8">
              <p className="max-w-sm font-mono text-[11px] leading-[1.9] text-ash">
                The API is a FastAPI app over SurrealDB, with retrieval and
                generation as explicit graph steps. Extend it where you need to.
              </p>
              <a
                href={DOCS}
                className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] text-foreground underline-offset-4 hover:underline"
              >
                Read the docs
                <ArrowUpRight className="size-3" />
              </a>
            </div>
          </div>

          <div className="px-6 pb-12">
            <Isometric object="terminal" className="mx-auto h-56 w-full max-w-lg" />
          </div>
        </div>
      </div>

      {/* FIG_02-05 — 2x2 grid */}
      <div className="relative">
        <div aria-hidden className="absolute inset-0 dot-grid opacity-30" />
        <div className="relative mx-auto grid max-w-6xl border-x border-hairline sm:grid-cols-2">
          {CELLS.map((c, i) => (
            <div
              key={c.fig}
              className={cn(
                "relative px-6 py-10",
                // horizontal rules between rows
                i >= 2 && "border-t border-hairline",
                // vertical rule between columns
                i % 2 === 1 && "sm:border-l sm:border-hairline"
              )}
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.14em] text-fg-tertiary">
                  {c.fig}
                </span>
                <ArrowUpRight className="size-3.5 text-fg-tertiary" />
              </div>

              <Isometric
                object={c.object}
                className={cn("h-36 w-full", i % 2 === 0 ? "sm:pr-6" : "")}
              />

              <h3 className="mt-6 text-[13px] font-medium text-foreground">{c.title}</h3>
              <p className="mt-1.5 max-w-[34ch] font-mono text-[11px] leading-[1.8] text-fg-tertiary">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-6 py-8">
          <a
            href={DOCS}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ash transition-colors hover:text-foreground"
          >
            Get started
            <ArrowUpRight className="size-3" />
          </a>
        </div>
      </div>
    </section>
  );
}

type Object = "terminal" | "stack" | "cartridge" | "switch" | "vault";

/**
 * Isometric line-art. Multi-stroke with visible depth, secondary lines and one
 * blue-filled lit element, per the reference.
 */
function Isometric({ object, className }: { object: Object; className?: string }) {
  if (object === "terminal" || object === "stack") {
    return (
      <DrawInSVG viewBox="0 0 260 190" className={className} float>
        {/* top face */}
        <DrawStroke d="M70 96 L150 56 L220 92 L140 132 Z" delay={0} />
        {/* left face */}
        <DrawStroke d="M70 96 L70 132 L140 168 L140 132" delay={0.15} />
        {/* right face */}
        <DrawStroke d="M220 92 L220 128 L140 168" delay={0.25} />
        {/* secondary detail lines on the top face */}
        <DrawStroke d="M92 98 L162 63" delay={0.35} />
        <DrawStroke d="M104 110 L174 75" delay={0.42} />
        <DrawStroke d="M116 122 L186 87" delay={0.5} />
        {/* side slots */}
        <DrawStroke d="M80 104 L80 128" delay={0.55} />
        <DrawStroke d="M88 108 L88 132" delay={0.6} />
        <DrawStroke d="M200 100 L200 124" delay={0.65} />
        {/* the one lit element */}
        <rect x="150" y="66" width="34" height="11" rx="2" className="fill-illus/80" transform="rotate(-26 150 66)" />
      </DrawInSVG>
    );
  }

  if (object === "cartridge") {
    return (
      <DrawInSVG viewBox="0 0 260 190" className={className} float>
        <DrawStroke d="M58 118 L118 86 L202 126 L142 158 Z" delay={0} />
        <DrawStroke d="M58 118 L58 136 L142 176 L142 158" delay={0.15} />
        <DrawStroke d="M202 126 L202 144 L142 176" delay={0.25} />
        {/* three cartridge bays */}
        {[0, 1, 2].map((i) => (
          <DrawStroke
            key={i}
            d={`M${78 + i * 34} 104 L${98 + i * 34} 94 L${98 + i * 34} 118 L${78 + i * 34} 128 Z`}
            delay={0.35 + i * 0.12}
          />
        ))}
        <DrawStroke d="M70 124 L96 111" delay={0.7} />
        <DrawStroke d="M150 108 L176 95" delay={0.78} />
        {/* the one lit element */}
        <rect x="118" y="88" width="18" height="14" rx="2" className="fill-illus/80" transform="rotate(-26 118 88)" />
      </DrawInSVG>
    );
  }

  if (object === "switch") {
    return (
      <DrawInSVG viewBox="0 0 260 190" className={className} float>
        <DrawStroke d="M84 108 Q84 88 108 88 L160 88 Q184 88 184 108 Q184 128 160 128 L108 128 Q84 128 84 108 Z" delay={0} />
        <DrawStroke d="M96 108 Q96 96 112 96 L156 96" delay={0.2} />
        <DrawStroke d="M172 120 Q172 132 156 132 L116 132" delay={0.35} />
        <DrawStroke d="M84 108 L72 116" delay={0.45} />
        <DrawStroke d="M184 108 L196 100" delay={0.5} />
        <DrawStroke d="M108 70 L160 70" delay={0.6} />
        <DrawStroke d="M108 146 L160 146" delay={0.68} />
        {/* the one lit element */}
        <circle cx="158" cy="108" r="12" className="fill-illus/80" />
      </DrawInSVG>
    );
  }

  // vault
  return (
    <DrawInSVG viewBox="0 0 260 190" className={className} float>
      <DrawStroke d="M70 96 L130 66 L190 96 L190 140 L130 170 L70 140 Z" delay={0} />
      <DrawStroke d="M70 96 L130 126 L190 96" delay={0.15} />
      <DrawStroke d="M130 126 L130 170" delay={0.25} />
      <DrawStroke d="M84 104 L84 128" delay={0.35} />
      <DrawStroke d="M176 104 L176 128" delay={0.4} />
      <DrawStroke d="M106 118 L154 118" delay={0.5} />
      <DrawStroke d="M106 134 L154 134" delay={0.58} />
      {/* the one lit element */}
      <circle cx="130" cy="148" r="9" className="fill-illus/80" />
    </DrawInSVG>
  );
}
