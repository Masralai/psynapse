"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Play,
  Pencil,
  Trash2,
  Wand2,
  Loader2,
  FileText,
} from "lucide-react";
import type { Transformation } from "@/lib/types";
import { AppPage } from "@/components/app/AppPage";
import { TransformationDialog } from "@/components/app/TransformationDialog";
import { PillTabs } from "@/components/common/PillTabs";
import { GlowCard } from "@/components/common/GlowCard";
import { useAllSources, useDeleteTransformation, useRunTransformation, useTransformations } from "@/lib/hooks/use-workspace";
import { FormattedText } from "@/components/app/StreamingAnswer";

type Tab = "prompts" | "playground";

export default function TransformationsPage() {
  const [tab, setTab] = useState<Tab>("prompts");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transformation | null>(null);
  const [selected, setSelected] = useState<Transformation | null>(null);

  const { data: transformations = [], isLoading } = useTransformations();

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (t: Transformation) => {
    setEditing(t);
    setDialogOpen(true);
  };
  const openPlayground = (t: Transformation) => {
    setSelected(t);
    setTab("playground");
  };

  return (
    <AppPage
      eyebrow="Create"
      title="Transformations"
      description="Reusable prompts that turn any source into a summary, a critique, or the facts you need."
      actions={
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-[12px] font-medium text-background transition-opacity hover:opacity-90"
        >
          <Plus className="size-3.5" />
          New prompt
        </button>
      }
    >
      <PillTabs
        value={tab}
        onValueChange={(v) => setTab(v as Tab)}
        items={[
          { value: "prompts", label: "Prompts", hint: transformations.length },
          { value: "playground", label: "Playground" },
        ]}
        className="mb-5"
      />

      {tab === "prompts" ? (
        isLoading ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="h-[140px] animate-shimmer rounded-card border border-hairline bg-card/40"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {transformations.map((t) => (
              <TransformationCard
                key={t.id}
                transformation={t}
                onEdit={() => openEdit(t)}
                onRun={() => openPlayground(t)}
              />
            ))}
            <button
              onClick={openCreate}
              className="flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-hairline-strong text-fg-tertiary transition-colors hover:border-fg-tertiary hover:text-foreground"
            >
              <Plus className="size-5" />
              <span className="text-[12px]">New transformation</span>
            </button>
          </div>
        )
      ) : (
        <Playground
          transformations={transformations}
          selected={selected}
          onSelect={setSelected}
        />
      )}

      <TransformationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transformation={editing}
      />
    </AppPage>
  );
}

function TransformationCard({
  transformation,
  onEdit,
  onRun,
}: {
  transformation: Transformation;
  onEdit: () => void;
  onRun: () => void;
}) {
  const del = useDeleteTransformation();
  return (
    <GlowCard glow="violet" className="flex flex-col p-4">
      <div className="flex items-start gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-md border border-hairline bg-background/50">
          <Wand2 className="size-3.5 text-fg-secondary" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[13px] font-medium">
              {transformation.title}
            </h3>
            {transformation.applyDefault && (
              <span className="shrink-0 rounded-full bg-coral-tint px-1.5 font-mono text-[9px] uppercase tracking-wide text-coral">
                default
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[12px] text-fg-tertiary">
            {transformation.description || "No description."}
          </p>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 rounded-md border border-hairline bg-background/40 px-2 py-1.5 font-mono text-[10.5px] leading-relaxed text-fg-tertiary">
        {transformation.prompt}
      </p>

      <div className="mt-auto flex items-center gap-1 pt-3">
        <button
          onClick={onRun}
          className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] text-foreground transition-colors hover:bg-white/[0.1]"
        >
          <Play className="size-3" /> Run
        </button>
        <button
          onClick={onEdit}
          aria-label={`Edit ${transformation.title}`}
          className="grid size-6 place-items-center rounded text-fg-tertiary hover:bg-white/[0.05] hover:text-foreground"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          onClick={() => del.mutate(transformation.id)}
          aria-label={`Delete ${transformation.title}`}
          className="grid size-6 place-items-center rounded text-fg-tertiary hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-3.5" />
        </button>
        <span className="ml-auto font-mono text-[10px] text-fg-tertiary">
          {transformation.modelId ?? "default model"}
        </span>
      </div>
    </GlowCard>
  );
}

function Playground({
  transformations,
  selected,
  onSelect,
}: {
  transformations: Transformation[];
  selected: Transformation | null;
  onSelect: (t: Transformation) => void;
}) {
  const { data: sources = [] } = useAllSources();
  const run = useRunTransformation();
  const [sourceId, setSourceId] = useState("");
  const [input, setInput] = useState("");

  const active = selected ?? transformations[0] ?? null;

  const source = useMemo(
    () => sources.find((s) => s.id === sourceId),
    [sources, sourceId]
  );

  const effectiveInput = input || (source ? `${source.title} — ${source.origin ?? ""}` : "");

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-3">
          <div>
            <Label>Transformation</Label>
            <select
              value={active?.id ?? ""}
              onChange={(e) => {
                const t = transformations.find((x) => x.id === e.target.value);
                if (t) onSelect(t);
              }}
              className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 text-[13px] text-foreground focus:border-hairline-strong focus:outline-none"
            >
              {transformations.map((t) => (
                <option key={t.id} value={t.id} className="bg-popover">
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Source (optional)</Label>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 text-[13px] text-foreground focus:border-hairline-strong focus:outline-none"
            >
              <option value="" className="bg-popover">
                Paste text instead
              </option>
              {sources.map((s) => (
                <option key={s.id} value={s.id} className="bg-popover">
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Input</Label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={source ? `Uses “${source.title}”` : "Paste source text…"}
              rows={6}
              className="w-full resize-none rounded-md border border-hairline bg-background/60 px-3 py-2 font-mono text-[12px] text-foreground placeholder:text-fg-tertiary focus:border-hairline-strong focus:outline-none"
            />
          </div>

          <button
            onClick={() =>
              run.mutate({ id: active!.id, inputText: effectiveInput })
            }
            disabled={!active || !effectiveInput.trim() || run.isPending}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12px] font-medium text-background transition-opacity disabled:opacity-30"
          >
            {run.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5" />
            )}
            Run
          </button>
        </div>

        <div className="min-h-[220px] rounded-card border border-hairline bg-card/50 p-3">
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
            <FileText className="size-3" />
            Output
          </div>
          {run.error ? (
            <p className="text-[13px] text-destructive">
              {(run.error as Error).message}
            </p>
          ) : run.data ? (
            <pre className="whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-fg-secondary">
              <FormattedText text={run.data.output} />
            </pre>
          ) : (
            <p className="py-10 text-center text-[12px] text-fg-tertiary">
              Run a transformation to see its output.
            </p>
          )}
        </div>
      </div>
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
