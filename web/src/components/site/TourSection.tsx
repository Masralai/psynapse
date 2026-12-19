"use client";

import { useState } from "react";

const TABS = ["Collect", "Ask", "Reuse"] as const;

const SOURCES = [
  { title: "Q3 board memo", meta: "pdf · 12 pages" },
  { title: "Customer interviews", meta: "transcript" },
  { title: "Competitor pricing", meta: "web page" },
];

const TRANSFORMATIONS = [
  { title: "Summary", meta: "one page, plain language" },
  { title: "Critique", meta: "holes and weak claims" },
  { title: "Key facts", meta: "numbers and dates" },
];

function ScrawlArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 40"
      aria-hidden
      className={`h-[34px] w-11 shrink-0 fill-none stroke-impulse stroke-2 [stroke-linecap:round] ${className ?? ""}`}
    >
      <path d="M3 6C28 0 48 12 53 34M53 34l-9-5M53 34l2-11" />
    </svg>
  );
}

export function TourSection() {
  const [step, setStep] = useState(0);
  const [struck, setStruck] = useState<Set<number>>(new Set());

  const toggleSource = (index: number) => {
    setStruck((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const noteBase =
    "pointer-events-none mb-3.5 items-center gap-1.5 font-hand text-[24px] font-medium leading-none text-impulse md:absolute md:mb-0 md:whitespace-nowrap";

  const noteVisibility = (index: number) =>
    step === index ? "flex opacity-100" : "hidden md:flex md:opacity-30";

  const panelClass = (index: number) =>
    `min-h-0 bg-room-2 p-4 transition-[background-color,box-shadow] duration-200 md:min-h-[320px] ${
      step === index ? "bg-room-3 ring-1 ring-inset ring-hair-strong" : ""
    }`;

  return (
    <section id="tour" className="my-[110px]">
      <h2 className="mb-3.5 text-[clamp(28px,4vw,44px)] font-bold leading-[1.05] tracking-[-0.025em] text-paper">
        A notebook for every project.
      </h2>
      <p className="mb-10 max-w-[54ch] text-[16px] leading-[1.65] text-mute">
        Collect sources, ask across them, and reuse the prompts that work. Pick
        a step to see where it happens.
      </p>

      <div className="mb-6 flex flex-wrap gap-2 md:mb-[84px]">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            type="button"
            aria-pressed={step === i}
            onClick={() => setStep(i)}
            className={`rounded-full border px-[18px] py-2 text-[15px] transition-colors duration-150 ${
              step === i
                ? "border-impulse bg-room-3 text-paper"
                : "border-hair text-mute hover:text-paper"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="relative mb-[96px]">
        <span
          className={`${noteBase} md:left-[6%] md:top-[-58px] md:-rotate-3 ${noteVisibility(0)}`}
        >
          click one to strike it out
          <ScrawlArrow />
        </span>
        <span
          className={`${noteBase} md:bottom-[-70px] md:left-[38%] md:rotate-2 md:items-end ${noteVisibility(1)}`}
        >
          <ScrawlArrow className="-scale-y-100" />
          every claim cites its passage
        </span>
        <span
          className={`${noteBase} md:right-[3%] md:top-[-58px] md:rotate-3 ${noteVisibility(2)}`}
        >
          saved prompts, any source
          <ScrawlArrow className="-scale-x-100" />
        </span>

        <div className="grid grid-cols-1 gap-px rounded-[14px] border border-hair bg-hair md:grid-cols-[210px_1fr_200px]">
          <div
            className={`${panelClass(0)} rounded-t-[13px] md:rounded-l-[13px] md:rounded-tr-none`}
          >
            <h4 className="mb-3 font-mono text-[12px] font-normal text-mute">
              sources
            </h4>
            {SOURCES.map((source, i) => {
              const off = struck.has(i);
              return (
                <button
                  key={source.title}
                  type="button"
                  aria-pressed={off}
                  onClick={() => toggleSource(i)}
                  className={`block w-full rounded-md px-2 py-2 text-left text-[14px] leading-[1.5] transition-colors hover:bg-raised ${
                    off ? "text-mute-light line-through" : "text-copy"
                  }`}
                >
                  {source.title}
                  <small
                    className={`block text-[12px] ${
                      off ? "text-mute-light" : "text-mute"
                    }`}
                  >
                    {source.meta}
                  </small>
                </button>
              );
            })}
          </div>

          <div className={panelClass(1)}>
            <h4 className="mb-3 font-mono text-[12px] font-normal text-mute">
              chat
            </h4>
            <div className="mb-3.5 ml-auto w-max max-w-[90%] rounded-[12px_12px_3px_12px] bg-raised px-3 py-2 text-[14px] leading-[1.5] text-copy">
              Why did churn rise last quarter?
            </div>
            <div className="text-[14.5px] leading-[1.65] text-copy">
              Support wait times doubled after the March release
              <sup className="font-mono text-[11px] text-impulse">[1]</sup>, and
              customers said onboarding felt slower than before
              <sup className="font-mono text-[11px] text-impulse">[2]</sup>.
            </div>
          </div>

          <div
            className={`${panelClass(2)} rounded-b-[13px] md:rounded-r-[13px] md:rounded-bl-none`}
          >
            <h4 className="mb-3 font-mono text-[12px] font-normal text-mute">
              transformations
            </h4>
            <div className="space-y-2">
              {TRANSFORMATIONS.map((tr) => (
                <div
                  key={tr.title}
                  className="rounded-md border border-hair px-[11px] py-[9px] text-[14px] leading-[1.5] text-copy"
                >
                  {tr.title}
                  <small className="block text-[12px] text-mute">
                    {tr.meta}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
