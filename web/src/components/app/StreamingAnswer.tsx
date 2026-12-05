"use client";

import { useState } from "react";
import {
  ChevronDown,
  Lightbulb,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import type { StrategyData } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StreamingAnswerProps {
  isStreaming: boolean;
  strategy: StrategyData | null;
  answers: string[];
  finalAnswer: string | null;
  error: string | null;
}

/**
 * Renders the multi-model answer: the strategy trace and intermediate answers
 * collapse by default; the final answer is always open and streams in.
 */
export function StreamingAnswer({
  isStreaming,
  strategy,
  answers,
  finalAnswer,
  error,
}: StreamingAnswerProps) {
  if (!strategy && answers.length === 0 && !finalAnswer && !isStreaming && !error) {
    return null;
  }

  return (
    <div className="mt-5 space-y-2.5" aria-live="polite" aria-busy={isStreaming}>
      {strategy && <StrategyTrace strategy={strategy} />}

      {answers.length > 0 && (
        <Collapsible
          title={
            <span className="flex items-center gap-2">
              <Lightbulb className="size-3.5 text-fg-secondary" />
              Individual answers
              <span className="font-mono text-[10px] text-fg-tertiary">
                {answers.length}
              </span>
            </span>
          }
        >
          <div className="space-y-2">
            {answers.map((a, i) => (
              <p
                key={i}
                className="rounded-md border border-hairline bg-background/40 p-2.5 text-[12.5px] leading-relaxed text-fg-secondary"
              >
                {a}
              </p>
            ))}
          </div>
        </Collapsible>
      )}

      {(finalAnswer || isStreaming || error) && (
        <div className="rounded-card border border-hairline-strong bg-card/60 p-4">
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
            {isStreaming && !finalAnswer ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Working
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5 text-[var(--ok)]" />
                Final answer
              </>
            )}
          </div>

          {error ? (
            <p className="text-[13px] text-destructive">{error}</p>
          ) : (
            <div className="reading text-[14px] leading-[1.7] text-foreground/90">
              <FormattedText text={finalAnswer ?? ""} />
              {isStreaming && (
                <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-coral align-middle" />
              )}
              {isStreaming && !finalAnswer && (
                <span className="text-fg-tertiary">
                  Planning searches and reading passages…
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StrategyTrace({ strategy }: { strategy: StrategyData }) {
  return (
    <Collapsible
      defaultOpen={false}
      title={
        <span className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-coral" />
          Strategy
        </span>
      }
    >
      <div className="space-y-3">
        <p className="text-[12.5px] leading-relaxed text-fg-secondary">
          {strategy.reasoning}
        </p>
        {strategy.searches.length > 0 && (
          <ol className="space-y-1.5">
            {strategy.searches.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] border border-hairline bg-background/50 font-mono text-[9px] text-fg-tertiary">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-fg-secondary">
                    {s.term}
                  </p>
                  <p className="text-[11px] text-fg-tertiary">
                    {s.instructions}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Collapsible>
  );
}

function Collapsible({
  title,
  children,
  defaultOpen = false,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-card border border-hairline bg-card/40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3 py-2.5 text-[12px] font-medium text-fg-secondary hover:text-foreground"
      >
        {title}
        <ChevronDown
          className={cn(
            "size-3.5 text-fg-tertiary transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

/**
 * Minimal inline renderer: **bold**, _italic_, and [n] citation markers.
 * Keeps the final answer readable without pulling in a full markdown engine.
 */
export function FormattedText({ text }: { text: string }) {
  const nodes: React.ReactNode[] = [];
  const blocks = text.split("\n");
  blocks.forEach((block, bi) => {
    if (bi > 0) nodes.push(<br key={`br-${bi}`} />);
    const tokens = block.split(/(\*\*[^*]+\*\*|_[^_]+_|\[\d+\])/g);
    tokens.forEach((token, ti) => {
      if (!token) return;
      const bold = token.match(/^\*\*([^*]+)\*\*$/);
      if (bold) {
        nodes.push(
          <strong key={`b-${bi}-${ti}`} className="font-semibold text-foreground">
            {bold[1]}
          </strong>
        );
        return;
      }
      const italic = token.match(/^_([^_]+)_$/);
      if (italic) {
        nodes.push(
          <em key={`i-${bi}-${ti}`} className="text-fg-secondary">
            {italic[1]}
          </em>
        );
        return;
      }
      const cite = token.match(/^\[(\d+)\]$/);
      if (cite) {
        nodes.push(
          <span
            key={`c-${bi}-${ti}`}
            className="mx-0.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-[5px] border border-coral/40 bg-coral-tint px-1 align-baseline font-mono text-[10px] leading-none text-coral"
          >
            {cite[1]}
          </span>
        );
        return;
      }
      nodes.push(<span key={`t-${bi}-${ti}`}>{token}</span>);
    });
  });
  return <>{nodes}</>;
}
