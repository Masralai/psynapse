"use client";

import { useState } from "react";
import {
  Search,
  Send,
  StopCircle,
  Sparkles,
  FileText,
  StickyNote,
  Loader2,
} from "lucide-react";
import type { SearchMode } from "@/lib/types";
import { AppPage } from "@/components/app/AppPage";
import { PillTabs } from "@/components/common/PillTabs";
import { NotebookScopeSelector } from "@/components/app/NotebookScopeSelector";
import { StreamingAnswer } from "@/components/app/StreamingAnswer";
import { Kbd } from "@/components/ui/kbd";
import { useAsk } from "@/lib/hooks/use-ask";
import { useSearch, useSettings } from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";

type Mode = "ask" | "search";

export default function SearchPage() {
  const [mode, setMode] = useState<Mode>("ask");
  const [scope, setScope] = useState<string[]>([]);

  return (
    <AppPage
      eyebrow="Process"
      title="Ask & Search"
      description="Ask across everything you've collected, or run a direct retrieval pass over sources and notes."
    >
      <PillTabs
        value={mode}
        onValueChange={(v) => setMode(v as Mode)}
        items={[
          { value: "ask", label: "Ask", hint: "grounded" },
          { value: "search", label: "Search", hint: "retrieval" },
        ]}
        className="mb-5"
      />

      {mode === "ask" ? (
        <AskPanel scope={scope} onScopeChange={setScope} />
      ) : (
        <SearchPanel scope={scope} onScopeChange={setScope} />
      )}
    </AppPage>
  );
}

function AskPanel({
  scope,
  onScopeChange,
}: {
  scope: string[];
  onScopeChange: (ids: string[]) => void;
}) {
  const { data: settings } = useSettings();
  const ask = useAsk();
  const [question, setQuestion] = useState("");

  const model = settings?.chatModel ?? "gpt-4o";

  const submit = () => {
    if (!question.trim() || ask.isStreaming) return;
    ask.sendAsk(
      question.trim(),
      { strategy: model, answer: model, finalAnswer: model },
      { notebookIds: scope }
    );
  };

  return (
    <div className="rounded-panel border border-hairline bg-card/50 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-md border border-hairline bg-background/50">
          <Sparkles className="size-3.5 text-coral" />
        </span>
        <div>
          <div className="text-[13px] font-medium">Ask your knowledge base</div>
          <div className="font-mono text-[10px] text-fg-tertiary">
            strategy → answers → final · {model}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl border border-hairline bg-background/50 p-2 focus-within:border-hairline-strong">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
            rows={3}
            placeholder="What does the evidence say about…"
            className="w-full resize-none bg-transparent px-1.5 py-1 text-[14px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-64">
            <NotebookScopeSelector
              selectedIds={scope}
              onChange={onScopeChange}
              disabled={ask.isStreaming}
            />
          </div>
          <div className="flex flex-1 items-center gap-2 sm:justify-end">
            <span className="hidden items-center gap-1 font-mono text-[10px] text-fg-tertiary sm:flex">
              <Kbd>⌘</Kbd>
              <Kbd>↵</Kbd>
              to ask
            </span>
            {ask.isStreaming ? (
              <button
                onClick={ask.stop}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline-strong px-4 py-2 text-[12px] font-medium text-foreground hover:bg-white/5"
              >
                <StopCircle className="size-4" /> Stop
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!question.trim()}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12px] font-medium text-background transition-opacity disabled:opacity-30"
              >
                <Send className="size-3.5" /> Ask
              </button>
            )}
          </div>
        </div>
      </div>

      <StreamingAnswer
        isStreaming={ask.isStreaming}
        strategy={ask.strategy}
        answers={ask.answers}
        finalAnswer={ask.finalAnswer}
        error={ask.error}
      />
    </div>
  );
}

function SearchPanel({
  scope,
  onScopeChange,
}: {
  scope: string[];
  onScopeChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<SearchMode>("text");
  const [searchSources, setSearchSources] = useState(true);
  const [searchNotes, setSearchNotes] = useState(true);
  const search = useSearch();

  const run = () => {
    if (!query.trim()) return;
    search.mutate({
      query: query.trim(),
      type,
      limit: 25,
      searchSources,
      searchNotes,
      minimumScore: 0.2,
      notebookIds: scope,
    });
  };

  const data = search.data;
  const isEmptyQuery = !query.trim();

  return (
    <div className="space-y-4">
      <div className="rounded-panel border border-hairline bg-card/50 p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-md border border-hairline bg-background/60 px-3 py-2 focus-within:border-hairline-strong">
            <Search className="size-4 text-fg-tertiary" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              placeholder="Search sources and notes…"
              aria-label="Search query"
              autoComplete="off"
              className="w-full bg-transparent text-[13px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
            />
          </div>
          <button
            onClick={run}
            disabled={isEmptyQuery || search.isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12px] font-medium text-background transition-opacity disabled:opacity-30"
          >
            {search.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Search className="size-3.5" />
            )}
            Search
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Mode</Label>
            <div className="inline-flex rounded-md border border-hairline p-0.5">
              {(["text", "vector"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={cn(
                    "rounded px-2.5 py-1 text-[11px] capitalize transition-colors",
                    type === t
                      ? "bg-white/[0.07] text-foreground"
                      : "text-fg-tertiary hover:text-foreground"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Include</Label>
            <div className="flex items-center gap-3 text-[11px]">
              <Toggle
                checked={searchSources}
                onChange={setSearchSources}
                icon={<FileText className="size-3" />}
                label="Sources"
              />
              <Toggle
                checked={searchNotes}
                onChange={setSearchNotes}
                icon={<StickyNote className="size-3" />}
                label="Notes"
              />
            </div>
          </div>

          <div>
            <NotebookScopeSelector
              selectedIds={scope}
              onChange={onScopeChange}
              disabled={search.isPending}
            />
          </div>
        </div>
      </div>

      {data && (
        <div>
          <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
            <span>
              {data.totalCount} result{data.totalCount === 1 ? "" : "s"}
            </span>
            <span className="rounded-full border border-hairline px-1.5 py-0.5">
              {data.searchType}
            </span>
          </div>

          {data.results.length === 0 ? (
            <div className="rounded-card border border-hairline bg-card/40 py-10 text-center text-[12px] text-fg-tertiary">
              No results for “{query}”.
            </div>
          ) : (
            <ul className="space-y-1.5">
              {data.results.map((r) => (
                <li key={r.id}>
                  <div className="group rounded-card border border-hairline bg-card/50 px-3 py-2.5 transition-colors hover:border-hairline-strong">
                    <div className="flex items-center gap-2">
                      {r.id.startsWith("note:") ? (
                        <StickyNote className="size-3.5 text-type-note" />
                      ) : (
                        <FileText className="size-3.5 text-type-pdf" />
                      )}
                      <span className="truncate text-[13px] text-foreground">
                        {r.title}
                      </span>
                      <span className="ml-auto shrink-0 rounded-full border border-hairline bg-surface-raised px-1.5 font-mono text-[10px] text-fg-secondary tabular">
                        {r.finalScore.toFixed(2)}
                      </span>
                    </div>
                    {r.matches?.[0] && (
                      <p className="mt-1 truncate pl-5 font-mono text-[10.5px] text-fg-tertiary">
                        {r.matches[0]}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
      {children}
    </span>
  );
}

function Toggle({
  checked,
  onChange,
  icon,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 transition-colors",
        checked
          ? "border-hairline-strong bg-white/[0.05] text-foreground"
          : "border-hairline text-fg-tertiary hover:text-foreground"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
