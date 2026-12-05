"use client";

import { SectionShell } from "@/components/atmosphere/SectionShell";

const SOURCES = [
  {
    type: "PDFs",
    anchor: "Page and chunk",
    body: "Reports, papers, and decks are split into page-anchored chunks. When an answer cites a PDF, the citation points back to the page it came from.",
    example: "Example: annual-report.pdf, page 14",
  },
  {
    type: "Web pages",
    anchor: "Section",
    body: "Articles and documentation are captured with their heading structure. Citations resolve to the section that held the passage.",
    example: "Example: a docs page, “Authentication” section",
  },
  {
    type: "YouTube",
    anchor: "Timestamp",
    body: "A video transcript is stored with time markers. A citation can take you to the moment in the recording.",
    example: "Example: 04:12 in a recorded talk",
  },
  {
    type: "Audio",
    anchor: "Transcript line",
    body: "Uploaded recordings are transcribed and indexed. Answers can cite the transcript segment they used.",
    example: "Example: a meeting recording, transcript segment",
  },
] as const;

export function SourceCarousel() {
  return (
    <section data-section="sources" data-ready="true" className="relative overflow-hidden">
      <SectionShell
        label="Sources"
        title="Bring the material you already have."
        copy="Psynapse indexes each source type differently so a citation can point to the right place."
      >
        <div className="grid gap-px overflow-hidden rounded-[16px] border border-hairline bg-hairline md:grid-cols-2">
          {SOURCES.map((source, index) => (
            <article
              key={source.type}
              className={[
                "bg-background/80 p-6 backdrop-blur-sm",
                index === 0 ? "md:row-span-2 md:p-8" : "",
              ].join(" ")}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3
                  className={[
                    "font-medium tracking-tight text-foreground",
                    index === 0 ? "text-[24px]" : "text-[18px]",
                  ].join(" ")}
                >
                  {source.type}
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
                  {source.anchor}
                </span>
              </div>

              <p
                className={[
                  "mt-4 max-w-[42ch] leading-relaxed text-fg-secondary",
                  index === 0 ? "text-[15px]" : "text-[13px]",
                ].join(" ")}
              >
                {source.body}
              </p>

              <p className="mt-6 border-t border-hairline pt-4 font-mono text-[11px] text-fg-tertiary">
                {source.example}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-4 text-[12px] text-fg-tertiary">
          Supported in the app today: PDF, web link, YouTube, audio, and notes.
        </p>
      </SectionShell>
    </section>
  );
}
