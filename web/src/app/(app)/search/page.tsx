"use client";

import { useMemo, useState } from "react";
import type { SearchMode } from "@/lib/types";
import { StreamingAnswer } from "@/components/app/StreamingAnswer";
import { useAsk } from "@/lib/hooks/use-ask";
import { useNotebooks, useSearch, useSettings } from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";
import { CircleNotch, MagnifyingGlass } from "@phosphor-icons/react";

type Mode = "ask" | "search";

export default function SearchPage() {
  const [mode, setMode] = useState<Mode>("ask");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<string[]>([]);
  const [searchSources, setSearchSources] = useState(true);
  const [searchNotes, setSearchNotes] = useState(true);
  const { data: notebooks = [] } = useNotebooks();
  const { data: settings } = useSettings();
  const ask = useAsk();
  const search = useSearch();

  const model = settings?.chatModel ?? "No default model";
  const notebookOptions = useMemo(() => notebooks.slice(0, 4), [notebooks]);

  const runAsk = () => {
    if (!query.trim() || ask.isStreaming) return;
    ask.sendAsk(
      query.trim(),
      { strategy: model, answer: model, finalAnswer: model },
      { notebookIds: scope }
    );
  };

  const runSearch = () => {
    if (!query.trim()) return;
    search.mutate({
      query: query.trim(),
      type: "text" as SearchMode,
      limit: 25,
      searchSources,
      searchNotes,
      minimumScore: 0.2,
      notebookIds: scope,
    });
  };

  const submit = () => {
    if (mode === "ask") runAsk();
    else runSearch();
  };

  const toggleScope = (id: string) => {
    setScope((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const data = search.data;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6">
          <div className="max-w-[640px]">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
              Ask &amp; Search
            </div>
            <h1 className="mt-3 text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground">
              Ask everything. <span className="text-fg-tertiary">Or just retrieve.</span>
            </h1>
            <p className="mt-3 text-[16px] leading-7 text-fg-tertiary">
              Ask across everything you’ve collected, or run a direct retrieval pass over sources and notes.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-[14px] border border-[#2f3031] bg-[#111214] p-3">
            <div className="inline-flex rounded-[9px] border border-[#2f3031] bg-[#111214] p-0.5">
              <Segment active={mode === "ask"} onClick={() => setMode("ask")}>Ask</Segment>
              <Segment active={mode === "search"} onClick={() => setMode("search")}>Retrieve</Segment>
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  submit();
                }
                if (e.key === "Enter" && mode === "search") {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder={mode === "ask" ? "Where do competitors disagree on pricing?" : "Search sources and notes…"}
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-[14px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
            />
            <div className="hidden items-center gap-1 sm:flex">
              <kbd className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">⌘</kbd>
              <kbd className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">↵</kbd>
            </div>
            {mode === "ask" && ask.isStreaming ? (
              <button
                onClick={ask.stop}
                className="rounded-[8px] border border-hairline-strong px-3 py-2 text-[12px] font-medium text-foreground hover:bg-white/[0.04]"
              >
                Stop
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!query.trim() || (mode === "search" && search.isPending)}
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#e6e6e6] px-3.5 py-2 text-[13px] font-medium text-[#454647] transition-opacity disabled:opacity-30"
              >
                {mode === "search" && search.isPending ? <CircleNotch className="size-3.5 animate-spin" /> : <MagnifyingGlass className="size-3.5" />}
                {mode === "ask" ? "Ask" : "Retrieve"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">Scope</span>
            <Chip active={searchSources} onClick={() => setSearchSources((v) => !v)}>Sources</Chip>
            <Chip active={searchNotes} onClick={() => setSearchNotes((v) => !v)}>Notes</Chip>
            {notebookOptions.map((n) => (
              <Chip key={n.id} active={scope.includes(n.id)} onClick={() => toggleScope(n.id)}>
                {n.name}
              </Chip>
            ))}
            {scope.length > 0 && (
              <button
                onClick={() => setScope([])}
                className="px-2 py-1 text-[12px] text-fg-tertiary transition-colors hover:text-foreground"
              >
                Clear scope
              </button>
            )}
          </div>

          <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0">
              <div className="mb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                  {mode === "ask" ? `Answer · ${model}` : "Retrieval"}
                </span>
              </div>

              {mode === "ask" ? (
                <div className="max-w-[760px]">
                  {!ask.strategy && !ask.finalAnswer && !ask.error && ask.answers.length === 0 && !ask.isStreaming ? (
                    <p className="text-[16px] leading-[1.7] text-fg-tertiary">
                      Ask a question across your notebooks. I’ll plan the search, read passages, and answer with citations.
                    </p>
                  ) : (
                    <StreamingAnswer
                      isStreaming={ask.isStreaming}
                      strategy={ask.strategy}
                      answers={ask.answers}
                      finalAnswer={ask.finalAnswer}
                      error={ask.error}
                    />
                  )}
                </div>
              ) : (
                <div className="max-w-[760px]">
                  {!data ? (
                    <p className="text-[16px] leading-[1.7] text-fg-tertiary">
                      Run a retrieval pass to see the most relevant passages from your sources and notes.
                    </p>
                  ) : data.results.length === 0 ? (
                    <div className="rounded-[12px] border border-hairline bg-[#07080a] px-4 py-10 text-center text-[13px] text-fg-tertiary">
                      No results for “{query}”.
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {data.results.map((r, i) => (
                        <li key={r.id} className="rounded-[12px] border border-hairline bg-[#07080a] p-4">
                          <div className="flex items-start gap-3">
                            <span className="inline-flex min-w-[18px] items-center justify-center rounded-[5px] bg-[#452324] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#ff6363]">
                              {i + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-[14px] text-foreground">{r.title}</span>
                                <span className="ml-auto shrink-0 font-mono text-[10px] text-fg-tertiary tabular-nums">
                                  {r.finalScore.toFixed(2)}
                                </span>
                              </div>
                              {r.matches?.[0] && (
                                <p className="mt-1 text-[13px] leading-6 text-fg-tertiary">{r.matches[0]}</p>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">Retrieval pass</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                  {data ? `${data.totalCount} result${data.totalCount === 1 ? "" : "s"}` : "Ranked by relevance"}
                </span>
              </div>

              <div className="space-y-2.5">
                {(data?.results ?? []).slice(0, 6).map((r, i) => (
                  <div key={r.id} className="rounded-[12px] border border-hairline bg-[#07080a] p-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex min-w-[18px] items-center justify-center rounded-[5px] bg-[#452324] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#ff6363]">
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">{r.title}</span>
                      <span className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[10px] text-fg-tertiary">⌘{i + 1}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-fg-tertiary">
                      {r.matches?.[0] || "Matching passage"}
                    </p>
                    <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-[#1b1c1e]">
                      <div className="h-full rounded-full bg-[#ff6363]" style={{ width: `${Math.max(8, Math.round((r.finalScore || 0) * 100))}%` }} />
                    </div>
                    <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                      {r.id.startsWith("note:") ? "Note" : "Source"} · score {r.finalScore.toFixed(2)}
                    </div>
                  </div>
                ))}

                {!data && (
                  <div className="rounded-[12px] border border-dashed border-hairline px-4 py-8 text-center text-[13px] leading-6 text-fg-tertiary">
                    Run Ask or Retrieve to populate ranked passages.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Segment({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-[6px] px-3.5 py-1.5 text-[13px] transition-colors",
        active ? "bg-[#e6e6e6] font-medium text-[#454647]" : "text-fg-tertiary hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
        active
          ? "border-[#e6e6e6] bg-[#e6e6e6] text-[#454647]"
          : "border-[#2f3031] text-fg-tertiary hover:border-hairline-strong hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
