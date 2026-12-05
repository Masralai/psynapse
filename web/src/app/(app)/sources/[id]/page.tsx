"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, ExternalLink } from "lucide-react";
import { AppPage } from "@/components/app/AppPage";
import { SourceIcon, sourceTypeLabel } from "@/components/app/SourceIcon";
import { StatusDot } from "@/components/app/StatusDot";
import { useAllSources, useChunks } from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";

export default function SourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: sources = [] } = useAllSources();
  const source = sources.find((s) => s.id === id);
  const { data: chunks = [] } = useChunks(id);

  if (!source) {
    return (
      <AppPage eyebrow="Collect" title="Source not found">
        <Link
          href="/sources"
          className="inline-flex items-center gap-1.5 text-[13px] text-fg-secondary hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to sources
        </Link>
      </AppPage>
    );
  }

  return (
    <AppPage
      eyebrow="Source"
      title={source.title}
      description={source.origin ?? sourceTypeLabel(source.type)}
      width="narrow"
      actions={
        <Link
          href="/sources"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] text-fg-secondary hover:bg-white/5 hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> All sources
        </Link>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-card border border-hairline bg-card/50 px-3 py-2.5">
        <span className="grid size-8 place-items-center rounded-md border border-hairline bg-background/50">
          <SourceIcon type={source.type} className="size-4" />
        </span>
        <div className="flex items-center gap-2 font-mono text-[10px] text-fg-tertiary">
          <StatusDot status={source.status} withLabel />
          {source.meta.pages && <span>{source.meta.pages} pages</span>}
          {source.meta.words && <span>{source.meta.words} words</span>}
          {source.meta.durationSec && (
            <span>{Math.round(source.meta.durationSec / 60)} min</span>
          )}
        </div>
        {source.origin?.startsWith("http") && (
          <a
            href={source.origin}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-fg-secondary hover:text-foreground"
          >
            <ExternalLink className="size-3" /> Open
          </a>
        )}
      </div>

      <div className="mb-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
        Indexed passages
        <span className="text-fg-tertiary/70">{chunks.length}</span>
      </div>

      {chunks.length === 0 ? (
        <div className="rounded-card border border-hairline bg-card/40 py-10 text-center text-[12px] text-fg-tertiary">
          {source.status === "processing"
            ? "Indexing… passages will appear when ready."
            : "No indexed passages yet."}
        </div>
      ) : (
        <div className="space-y-2">
          {chunks.map((chunk) => (
            <div
              key={chunk.id}
              className={cn(
                "rounded-card border border-hairline bg-card/50 p-3",
                "transition-colors hover:border-hairline-strong"
              )}
            >
              <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] text-fg-tertiary">
                <FileText className="size-3" />
                {chunk.ref}
              </div>
              <p className="text-[13px] leading-relaxed text-fg-secondary">
                {chunk.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </AppPage>
  );
}
