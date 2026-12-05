"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, FileText, ArrowUpRight } from "lucide-react";
import type { Source, SourceType } from "@/lib/types";
import { AppPage } from "@/components/app/AppPage";
import { SourceIcon, sourceTypeLabel } from "@/components/app/SourceIcon";
import { StatusDot } from "@/components/app/StatusDot";
import { GlowCard } from "@/components/common/GlowCard";
import { useAllSources, useNotebooks } from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";

const FILTERS: { value: "all" | SourceType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pdf", label: "PDF" },
  { value: "web", label: "Web" },
  { value: "youtube", label: "YouTube" },
  { value: "audio", label: "Audio" },
  { value: "note", label: "Notes" },
];

export default function SourcesPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | SourceType>("all");
  const { data: sources = [], isLoading } = useAllSources();
  const { data: notebooks = [] } = useNotebooks();

  const notebookName = useMemo(() => {
    const map = new Map(notebooks.map((n) => [n.id, n.name]));
    return (id: string) => map.get(id) ?? "Notebook";
  }, [notebooks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sources.filter((s) => {
      if (filter !== "all" && s.type !== filter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        (s.origin ?? "").toLowerCase().includes(q)
      );
    });
  }, [sources, query, filter]);

  const indexed = sources.filter((s) => s.status === "indexed").length;

  return (
    <AppPage
      eyebrow="Collect"
      title="Sources"
      description={`${indexed} of ${sources.length} sources indexed across your notebooks.`}
      actions={
        <>
          <div className="flex items-center gap-2 rounded-md border border-hairline bg-background/60 px-2 py-1.5">
            <Search className="size-3.5 text-fg-tertiary" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sources"
              aria-label="Search sources"
              className="w-36 bg-transparent text-[12px] text-foreground placeholder:text-fg-tertiary focus:outline-none sm:w-48"
            />
          </div>
          <Link
            href="/notebook/demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-[12px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <Plus className="size-3.5" />
            Add source
          </Link>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
              filter === f.value
                ? "border-hairline-strong bg-white/[0.06] text-foreground"
                : "border-hairline text-fg-tertiary hover:text-foreground"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-[92px] animate-shimmer rounded-card border border-hairline bg-card/40"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <GlowCard className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="mb-4 grid size-11 place-items-center rounded-full border border-hairline bg-background/50">
            <FileText className="size-5 text-fg-tertiary" />
          </span>
          <p className="text-[14px] font-medium text-foreground">
            No sources match.
          </p>
          <p className="mt-1 max-w-xs text-[12px] text-fg-tertiary">
            Try a different filter, or add a source from a notebook.
          </p>
        </GlowCard>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((source) => (
            <SourceTile
              key={source.id}
              source={source}
              notebook={notebookName(source.notebookId)}
            />
          ))}
        </div>
      )}
    </AppPage>
  );
}

function SourceTile({ source, notebook }: { source: Source; notebook: string }) {
  return (
    <Link
      href={`/sources/${encodeURIComponent(source.id)}`}
      className="group flex flex-col rounded-card border border-hairline bg-card/50 p-3 transition-colors hover:border-hairline-strong hover:bg-card"
    >
      <div className="flex items-start gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-md border border-hairline bg-background/50">
          <SourceIcon type={source.type} className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-medium text-foreground">
              {source.title}
            </span>
            <ArrowUpRight className="size-3 shrink-0 text-fg-tertiary opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          <div className="mt-0.5 truncate font-mono text-[10px] text-fg-tertiary">
            {source.origin ?? sourceTypeLabel(source.type)}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-hairline pt-2.5 font-mono text-[10px] text-fg-tertiary">
        <span className="truncate">{notebook}</span>
        <span className="ml-auto shrink-0">
          {source.status === "processing" ? (
            <span className="text-[var(--warn)]">{source.progress}%</span>
          ) : (
            <StatusDot status={source.status} />
          )}
        </span>
      </div>
    </Link>
  );
}
