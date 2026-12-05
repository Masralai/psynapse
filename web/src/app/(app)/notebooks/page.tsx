"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  BookOpen,
  FileText,
  Loader2,
} from "lucide-react";
import type { Notebook } from "@/lib/types";
import { AppPage } from "@/components/app/AppPage";
import { NotebookCard, NotebookRow } from "@/components/app/NotebookCard";
import { CreateNotebookDialog } from "@/components/app/CreateNotebookDialog";
import { DeleteNotebookDialog } from "@/components/app/DeleteNotebookDialog";
import { GlowCard } from "@/components/common/GlowCard";
import {
  useNotebooks,
  useRecentlyViewed,
  useUpdateNotebook,
} from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";

export default function NotebooksPage() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewMode>("grid");
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Notebook | null>(null);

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

  const onArchiveToggle = (notebook: Notebook) =>
    updateNotebook.mutate({
      id: notebook.id,
      patch: { archived: !notebook.archived },
    });

  const recentNotebooks = recent.filter((r) => r.type === "notebook");
  const recentSources = recent.filter((r) => r.type === "source");

  return (
    <AppPage
      eyebrow="Library"
      title="Notebooks"
      description="Every line of enquiry in one place. Each notebook scopes its own sources, notes and answers."
      actions={
        <>
          <div className="flex items-center rounded-md border border-hairline p-0.5">
            <ViewButton
              active={view === "grid"}
              onClick={() => setView("grid")}
              label="Grid view"
            >
              <LayoutGrid className="size-4" />
            </ViewButton>
            <ViewButton
              active={view === "list"}
              onClick={() => setView("list")}
              label="List view"
            >
              <List className="size-4" />
            </ViewButton>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-hairline bg-background/60 px-2 py-1.5">
            <Search className="size-3.5 text-fg-tertiary" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notebooks"
              aria-label="Search notebooks"
              className="w-36 bg-transparent text-[12px] text-foreground placeholder:text-fg-tertiary focus:outline-none sm:w-48"
            />
          </div>
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-[12px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <Plus className="size-3.5" />
            New notebook
          </button>
        </>
      }
    >
      {!normalized && (recentNotebooks.length > 0 || recentSources.length > 0) && (
        <section className="mb-8">
          <SectionHead label="Recently viewed" />
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={
                  item.type === "notebook"
                    ? `/notebook/${encodeURIComponent(item.id)}`
                    : `/sources/${encodeURIComponent(item.id)}`
                }
                className="group flex items-center gap-2.5 rounded-card border border-hairline bg-card/50 px-3 py-2 transition-colors hover:border-hairline-strong hover:bg-card"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-md border border-hairline bg-background/50">
                  {item.type === "notebook" ? (
                    <BookOpen className="size-3.5 text-fg-secondary" />
                  ) : (
                    <FileText className="size-3.5 text-fg-secondary" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] text-fg-secondary group-hover:text-foreground">
                    {item.title}
                  </span>
                  <span className="block font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
                    {item.type}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <SectionHead label="Active" count={active.length} className="mb-0" />
          {isLoading && (
            <Loader2 className="size-4 animate-spin text-fg-tertiary" />
          )}
        </div>

        {isLoading ? (
          <SkeletonGrid />
        ) : active.length === 0 ? (
          <EmptyNotebooks
            onCreate={() => setCreateOpen(true)}
            searching={!!normalized}
          />
        ) : view === "grid" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((notebook) => (
              <NotebookCard
                key={notebook.id}
                notebook={notebook}
                onArchiveToggle={onArchiveToggle}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-1.5">
            {active.map((notebook) => (
              <NotebookRow
                key={notebook.id}
                notebook={notebook}
                onArchiveToggle={onArchiveToggle}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        )}
      </section>

      {archivedFiltered.length > 0 && (
        <section className="mt-10">
          <SectionHead label="Archived" count={archivedFiltered.length} />
          <div className="grid gap-3 opacity-80 sm:grid-cols-2 lg:grid-cols-3">
            {archivedFiltered.map((notebook) => (
              <NotebookCard
                key={notebook.id}
                notebook={notebook}
                onArchiveToggle={onArchiveToggle}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        </section>
      )}

      <CreateNotebookDialog open={createOpen} onOpenChange={setCreateOpen} />
      <DeleteNotebookDialog
        notebook={pendingDelete}
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      />
    </AppPage>
  );
}

function SectionHead({
  label,
  count,
  className,
}: {
  label: string;
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary",
        className
      )}
    >
      {label}
      {count != null && <span className="text-fg-tertiary/70">{count}</span>}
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
        "grid size-7 place-items-center rounded transition-colors",
        active
          ? "bg-white/[0.07] text-foreground"
          : "text-fg-tertiary hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="h-[132px] animate-shimmer rounded-card border border-hairline bg-card/40"
        />
      ))}
    </div>
  );
}

function EmptyNotebooks({
  onCreate,
  searching,
}: {
  onCreate: () => void;
  searching: boolean;
}) {
  return (
    <GlowCard className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="mb-4 grid size-11 place-items-center rounded-full border border-hairline bg-background/50">
        {searching ? (
          <Search className="size-5 text-fg-tertiary" />
        ) : (
          <BookOpen className="size-5 text-fg-tertiary" />
        )}
      </span>
      <p className="text-[14px] font-medium text-foreground">
        {searching ? "No notebooks match." : "No notebooks yet."}
      </p>
      <p className="mt-1 max-w-xs text-[12px] text-fg-tertiary">
        {searching
          ? "Try a different search term."
          : "Create a notebook to collect sources and ask grounded questions."}
      </p>
      {!searching && (
        <button
          onClick={onCreate}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-[12px] font-medium text-background hover:opacity-90"
        >
          <Plus className="size-3.5" /> New notebook
        </button>
      )}
    </GlowCard>
  );
}
