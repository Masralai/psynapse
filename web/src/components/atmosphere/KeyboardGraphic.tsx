"use client";

import { cn } from "@/lib/utils";

/**
 * A faint keyboard graphic. Used behind the command-palette dock, the
 * principles tiles and the closing CTA. Keys can light on demand:
 * pass `litKeys` (indices) to highlight specific caps — the demo systems
 * animate which indices are lit.
 */
const ROWS: number[][] = [
  Array.from({ length: 14 }),
  Array.from({ length: 14 }),
  Array.from({ length: 13 }),
  Array.from({ length: 12 }),
];

interface KeyboardGraphicProps {
  className?: string;
  /** Set of key ids (row-col) to light. */
  litKeys?: Set<string>;
  /** Overall opacity of the whole graphic. */
  opacity?: number;
}

export function KeyboardGraphic({
  className,
  litKeys,
  opacity = 0.08,
}: KeyboardGraphicProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none select-none", className)}
      style={{ opacity }}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-2">
        {ROWS.map((row, r) => (
          <div key={r} className="flex justify-center gap-2">
            {row.map((_, c) => {
              const id = `${r}-${c}`;
              const lit = litKeys?.has(id);
              return (
                <span
                  key={c}
                  className={cn(
                    "h-11 flex-1 rounded-[7px] border transition-colors duration-200",
                    lit
                      ? "border-coral/60 bg-coral/25 shadow-[0_0_18px_rgba(255,99,99,0.4)]"
                      : "border-white/25 bg-white/[0.03]"
                  )}
                />
              );
            })}
          </div>
        ))}
        <div className="flex justify-center gap-2">
          <span className="h-11 w-1/5 rounded-[7px] border border-white/25 bg-white/[0.03]" />
          <span className="h-11 flex-[3] rounded-[7px] border border-white/25 bg-white/[0.03]" />
          <span className="h-11 w-1/5 rounded-[7px] border border-white/25 bg-white/[0.03]" />
        </div>
      </div>
    </div>
  );
}
