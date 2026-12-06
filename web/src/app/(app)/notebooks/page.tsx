"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClockCounterClockwise,
  List,
  MagnifyingGlass,
  Plus,
  SquaresFour,
} from "@phosphor-icons/react";
import type { Notebook } from "@/lib/types";
import { NotebookCard, NotebookRow } from "@/components/app/NotebookCard";
import { CreateNotebookDialog } from "@/components/app/CreateNotebookDialog";
import { DeleteNotebookDialog } from "@/components/app/DeleteNotebookDialog";
import { AppCommandPalette } from "@/components/app/AppCommandPalette";
import {
  useNotebooks,
  useRecentlyViewed,
  useUpdateNotebook,
} from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";

export default function NotebooksPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewMode>("grid");
  const [createOpen, setCreateOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Notebook | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { data: notebooks = [], isLoading } = useNotebooks(false);
  const { data: archived = [] } = useNotebooks(true);
  const { data: recent = [] } = useRecentlyViewed(6);
  const updateNotebook = useUpdateNotebook();

  const normalized = query.trim().toLowerCase();

  const active = useMemo(() => {
    if (!normalized) return notebooks;
    return notebooks.filter(
      (n) =>
        n.name.toLowerCase().includes(normalized) ||
        n.description.toLowerCase().includes(normalized)
    );
  }, [notebooks, normalized]);

  const archivedFiltered = useMemo(() => {
    if (!normalized) return archived;
    return archived.filter(
      (n) =>
        n.name.toLowerCase().includes(normalized) ||
        n.description.toLowerCase().includes(normalized)
    );
  }, [archived, normalized]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const inField = !!target?.closest("input, textarea, [contenteditable='true']");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") {
        if (inField) return;
        e.preventDefault();
        setCreateOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (inField) return;
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const onArchiveToggle = (notebook: Notebook) =>
    updateNotebook.mutate({
      id: notebook.id,
      patch: { archived: !notebook.archived },
    });

  const recentNotebooks = recent.filter((r) => r.type === "notebook").slice(0, 4);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-10">
          <div className="flex max-w-[760px] flex-col gap-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
              Ask across every notebook
            </div>
            <h1 className="max-w-[720px] text-[40px] font-normal leading-[1.08] tracking-[-0.02em] text-foreground sm:text-[48px]">
              Your sources, <span className="text-fg-tertiary">one keystroke away.</span>
            </h1>
            <button
              onClick={() => setPaletteOpen(true)}
              className="flex w-full items-center gap-3 rounded-[12px] border border-[#2f3031] bg-[#111214] px-4 py-3.5 text-left transition-colors hover:border-hairline-strong"
            >
              <MagnifyingGlass className="size-4 shrink-0 text-fg-tertiary" />
              <span className="flex-1 text-[14px] text-fg-tertiary">
                Search notebooks, or ask a question…
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <kbd className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">⌘</kbd>
                <kbd className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">K</kbd>
              </span>
            </button>
          </div>

          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                  Notebooks · {active.length}
                </span>
                <div className="flex items-center gap-2">
                  <label className="flex h-8 items-center gap-2 rounded-[8px] border border-hairline bg-surface-raised/50 px-2.5 text-fg-tertiary transition-colors focus-within:border-hairline-strong focus-within:text-fg-secondary">
                    <MagnifyingGlass className="size-3.5 shrink-0" />
                    <input
                      ref={searchRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Filter"
                      aria-label="Filter notebooks"
                      className="w-28 bg-transparent text-[12px] text-foreground placeholder:text-fg-tertiary focus:outline-none sm:w-40"
                    />
                  </label>
                  <div className="flex items-center rounded-[8px] border border-hairline bg-surface-raised/40 p-0.5">
                    <ViewButton active={view === "grid"} onClick={() => setView("grid")} label="Grid view">
                      <SquaresFour className="size-4" />
                    </ViewButton>
                    <ViewButton active={view === "list"} onClick={() => setView("list")} label="List view">
                      <List className="size-4" />
                    </ViewButton>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setCreateOpen(true)}
                className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#e6e6e6] px-3.5 text-[13px] font-medium text-[#454647] transition-opacity hover:opacity-90"
              >
                <Plus className="size-4" weight="bold" />
                New notebook
              </button>
            </div>

            {isLoading ? (
              <NotebookSkeleton view={view} />
            ) : active.length === 0 ? (
              <EmptyNotebooks
                onCreate={() => setCreateOpen(true)}
                searching={!!normalized}
                query={query}
                onClear={() => setQuery("")}
              />
            ) : view === "grid" ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {active.map((notebook) => (
                  <NotebookCard
                    key={notebook.id}
                    notebook={notebook}
                    onArchiveToggle={onArchiveToggle}
                    onDelete={setPendingDelete}
                  />
                ))}
                {!normalized && (
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="group flex min-h-[236px] flex-col items-center justify-center gap-2.5 rounded-[16px] border border-dashed border-[#2f3031] bg-transparent p-6 text-fg-tertiary transition-colors hover:border-hairline-strong hover:bg-white/[0.02] hover:text-foreground"
                  >
                    <span className="text-[28px] leading-none text-fg-secondary">+</span>
                    <span className="text-[14px]">Create notebook</span>
                    <span className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">⌘N</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-[14px] border border-hairline bg-surface-raised/20 p-1">
                {active.map((notebook) => (
                  <NotebookRow
                    key={notebook.id}
                    notebook={notebook}
                    onArchiveToggle={onArchiveToggle}
                    onDelete={setPendingDelete}
                  />
                ))}
                {!normalized && (
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="mt-1 flex w-full items-center gap-3 rounded-[10px] border border-dashed border-hairline px-3 py-2.5 text-left text-[13px] text-fg-tertiary transition-colors hover:bg-white/[0.03] hover:text-foreground"
                  >
                    <span className="grid size-8 place-items-center rounded-[8px] border border-hairline bg-surface-raised/50">
                      <Plus className="size-4" />
                    </span>
                    Create a new notebook
                  </button>
                )}
              </div>
            )}
          </div>

          {!normalized && recentNotebooks.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2 text-[12px] font-medium text-fg-tertiary">
                <ClockCounterClockwise className="size-3.5" />
                Recently viewed
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {recentNotebooks.map((item) => (
                  <Link
                    key={`${item.type}-${item.id}`}
                    href={`/notebook/${encodeURIComponent(item.id)}`}
                    className="group flex min-w-0 items-center gap-3 rounded-[10px] border border-hairline bg-surface-raised/30 px-3 py-2.5 transition-colors hover:border-hairline-strong hover:bg-surface-raised/60"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] text-fg-secondary transition-colors group-hover:text-foreground">
                        {item.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-fg-tertiary">Notebook</div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {archivedFiltered.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2 text-[12px] font-medium text-fg-tertiary">
                <span>Archived</span>
                <span className="font-mono text-[10px] text-fg-tertiary/70 tabular-nums">
                  {archivedFiltered.length}
                </span>
              </div>
              <div className={cn(view === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-4" : "rounded-[14px] border border-hairline bg-surface-raised/20 p-1 opacity-90")}>
                {archivedFiltered.map((notebook) =>
                  view === "grid" ? (
                    <NotebookCard
                      key={notebook.id}
                      notebook={notebook}
                      onArchiveToggle={onArchiveToggle}
                      onDelete={setPendingDelete}
                    />
                  ) : (
                    <NotebookRow
                      key={notebook.id}
                      notebook={notebook}
                      onArchiveToggle={onArchiveToggle}
                      onDelete={setPendingDelete}
                    />
                  )
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="flex h-10 shrink-0 items-center justify-end gap-4 border-t border-hairline px-5 font-mono text-[10px] text-fg-tertiary">
        <span className="hidden items-center gap-1.5 sm:flex">
          Open <kbd className="rounded border border-hairline bg-surface-raised px-1.5 py-0.5 text-[10px]">↵</kbd>
        </span>
        <span className="flex items-center gap-1.5">
          New notebook <kbd className="rounded border border-hairline bg-surface-raised px-1.5 py-0.5 text-[10px]">⌘N</kbd>
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          Command <kbd className="rounded border border-hairline bg-surface-raised px-1.5 py-0.5 text-[10px]">⌘K</kbd>
        </span>
      </div>

      <CreateNotebookDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(id) => router.push(`/notebook/${encodeURIComponent(id)}`)}
      />
      <DeleteNotebookDialog
        notebook={pendingDelete}
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      />
      <AppCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "grid size-7 place-items-center rounded-[7px] transition-colors",
        active
          ? "bg-white/[0.08] text-foreground"
          : "text-fg-tertiary hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function NotebookSkeleton({ view }: { view: ViewMode }) {
  if (view === "list") {
    return (
      <div className="rounded-[14px] border border-hairline bg-surface-raised/20 p-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-2 py-3">
            <div className="size-8 animate-pulse rounded-[8px] bg-white/[0.06]" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-36 animate-pulse rounded bg-white/[0.07]" />
              <div className="h-2.5 w-56 animate-pulse rounded bg-white/[0.04]" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-[16px] border border-hairline bg-card/40">
          <div className="h-[118px] animate-pulse bg-white/[0.04]" />
          <div className="space-y-3 p-4">
            <div className="h-2.5 w-20 animate-pulse rounded bg-white/[0.06]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.08]" />
            <div className="h-2.5 w-1/2 animate-pulse rounded bg-white/[0.04]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyNotebooks({
  onCreate,
  searching,
  query,
  onClear,
}: {
  onCreate: () => void;
  searching: boolean;
  query: string;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-hairline bg-surface-raised/20 px-6 py-16 text-center">
      <div className="mb-4 grid size-11 place-items-center rounded-[12px] border border-hairline bg-surface-raised/70 text-fg-secondary">
        {searching ? <MagnifyingGlass className="size-5" /> : <Plus className="size-5" />}
      </div>
      <p className="text-[15px] font-medium text-foreground">
        {searching ? "No notebooks match" : "No notebooks yet"}
      </p>
      <p className="mt-1.5 max-w-sm text-[13px] leading-6 text-fg-tertiary">
        {searching
          ? `Nothing matched “${query}”. Try a different name or description.`
          : "Create a notebook to collect sources and ask grounded questions with citations."}
      </p>
      <div className="mt-5 flex items-center gap-2">
        {searching ? (
          <button
            onClick={onClear}
            className="inline-flex h-9 items-center rounded-[10px] border border-hairline px-3.5 text-[13px] text-fg-secondary transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            Clear search
          </button>
        ) : null}
        {!searching && (
          <button
            onClick={onCreate}
            className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-[#e6e6e6] px-3.5 text-[13px] font-medium text-[#454647] transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" weight="bold" />
            New notebook
          </button>
        )}
      </div>
    </div>
  );
}
