"use client";

import { useEffect, useMemo, useState } from "react";
import type { Transformation } from "@/lib/types";
import { TransformationDialog } from "@/components/app/TransformationDialog";
import { useAllSources, useRunTransformation, useTransformations } from "@/lib/hooks/use-workspace";
import { FormattedText } from "@/components/app/StreamingAnswer";
import { cn } from "@/lib/utils";
import { CircleNotch, Copy, PencilSimple, Plus } from "@phosphor-icons/react";

export default function TransformationsPage() {
  const { data: transformations = [], isLoading } = useTransformations();
  const { data: sources = [] } = useAllSources();
  const run = useRunTransformation();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transformation | null>(null);
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [saveMode, setSaveMode] = useState<"note" | "source" | "chat">("note");

  const selected = useMemo(
    () => transformations.find((t) => t.id === selectedId) ?? transformations[0] ?? null,
    [transformations, selectedId]
  );

  useEffect(() => {
    if (!selectedId && transformations[0]) setSelectedId(transformations[0].id);
  }, [selectedId, transformations]);

  useEffect(() => {
    if (!sourceIds.length && sources[0]) setSourceIds([sources[0].id]);
  }, [sourceIds.length, sources]);

  const selectedSources = sources.filter((s) => sourceIds.includes(s.id));
  const inputText = selectedSources.map((s) => `${s.title}${s.origin ? ` — ${s.origin}` : ""}`).join("\n");

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (t: Transformation) => {
    setEditing(t);
    setDialogOpen(true);
  };

  const onRun = () => {
    if (!selected || !inputText.trim() || run.isPending) return;
    run.mutate({ id: selected.id, inputText });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-[640px]">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                Transformations
              </div>
              <h1 className="mt-3 text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground">
                Reusable prompts. <span className="text-fg-tertiary">Any source in, what you need out.</span>
              </h1>
              <p className="mt-3 text-[16px] leading-7 text-fg-tertiary">
                Reusable prompts that turn any source into a summary, a critique, or the facts you need.
              </p>
            </div>
            <button
              onClick={openCreate}
              className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#e6e6e6] px-3.5 text-[13px] font-medium text-[#454647] transition-opacity hover:opacity-90"
            >
              <Plus className="size-4" weight="bold" />
              New transformation
            </button>
          </div>

          <div className="grid min-h-0 gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
            <div className="min-w-0">
              <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                Library · {transformations.length}
              </div>
              <div className="space-y-2.5">
                {isLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-[74px] animate-pulse rounded-[12px] border border-hairline bg-white/[0.03]" />
                    ))
                  : transformations.map((t) => {
                      const active = t.id === selected?.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setSelectedId(t.id)}
                          className={cn(
                            "w-full rounded-[12px] border px-4 py-3.5 text-left transition-colors",
                            active
                              ? "border-[#ff6363] bg-[#452324]"
                              : "border-hairline bg-[#07080a] hover:border-hairline-strong"
                          )}
                        >
                          <div className="text-[15px] font-medium text-foreground">{t.title}</div>
                          <div className="mt-1 text-[13px] leading-5 text-fg-tertiary">
                            {t.description || "No description."}
                          </div>
                        </button>
                      );
                    })}
                {!isLoading && transformations.length === 0 && (
                  <button
                    onClick={openCreate}
                    className="flex w-full items-center justify-center rounded-[12px] border border-dashed border-[#2f3031] px-4 py-8 text-[13px] text-fg-tertiary transition-colors hover:border-hairline-strong hover:text-foreground"
                  >
                    Create your first transformation
                  </button>
                )}
              </div>
            </div>

            <div className="min-w-0">
              {selected ? (
                <div className="flex min-h-full flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-[18px] font-medium text-foreground">{selected.title}</h2>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                      Saved to library
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        onClick={() => openEdit(selected)}
                        className="inline-flex items-center gap-2 rounded-[8px] border border-[#2f3031] px-3 py-2 text-[12px] text-fg-secondary transition-colors hover:border-hairline-strong hover:text-foreground"
                      >
                        <PencilSimple className="size-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => navigator.clipboard.writeText(selected.prompt).catch(() => {})}
                        className="inline-flex items-center gap-2 rounded-[8px] border border-[#2f3031] px-3 py-2 text-[12px] text-fg-secondary transition-colors hover:border-hairline-strong hover:text-foreground"
                      >
                        <Copy className="size-3.5" />
                        Copy prompt
                      </button>
                    </div>
                  </div>

                  <div className="rounded-[12px] border border-hairline bg-[#07080a] p-5 font-mono text-[13px] leading-7 text-[#e6e6e6]">
                    <PromptPreview prompt={selected.prompt} />
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div>
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">Run on</div>
                      <div className="flex flex-wrap gap-2">
                        {sources.slice(0, 8).map((s) => {
                          const active = sourceIds.includes(s.id);
                          return (
                            <button
                              key={s.id}
                              onClick={() =>
                                setSourceIds((prev) =>
                                  prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                                )
                              }
                              className={cn(
                                "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
                                active
                                  ? "border-[#e6e6e6] bg-[#e6e6e6] text-[#454647]"
                                  : "border-[#2f3031] text-fg-tertiary hover:border-hairline-strong hover:text-foreground"
                              )}
                            >
                              {s.title}
                            </button>
                          );
                        })}
                        {sources.length === 0 && (
                          <span className="text-[12px] text-fg-tertiary">No sources available.</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">Save output as</div>
                      <div className="flex flex-wrap gap-2">
                        {([
                          ["note", "Note"],
                          ["source", "New source"],
                          ["chat", "Chat only"],
                        ] as const).map(([value, label]) => (
                          <button
                            key={value}
                            onClick={() => setSaveMode(value)}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
                              saveMode === value
                                ? "border-[#e6e6e6] bg-[#e6e6e6] text-[#454647]"
                                : "border-[#2f3031] text-fg-tertiary hover:border-hairline-strong hover:text-foreground"
                            )}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={onRun}
                      disabled={!inputText.trim() || run.isPending}
                      className="inline-flex items-center gap-2 rounded-[8px] bg-[#e6e6e6] px-4 py-2.5 text-[13px] font-medium text-[#454647] transition-opacity disabled:opacity-30"
                    >
                      {run.isPending && <CircleNotch className="size-3.5 animate-spin" />}
                      Run transformation
                    </button>
                    <span className="font-mono text-[10px] text-fg-tertiary">⌘ ↵</span>
                    <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                      {saveMode === "chat" ? "Output shown below" : `Will save as ${saveMode}`}
                    </span>
                  </div>

                  <div className="rounded-[12px] border border-hairline bg-[#07080a] p-4">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">Output</div>
                    {run.error ? (
                      <p className="text-[13px] text-destructive">{(run.error as Error).message}</p>
                    ) : run.data ? (
                      <div className="text-[13px] leading-7 text-fg-secondary">
                        <FormattedText text={run.data.output} />
                      </div>
                    ) : (
                      <p className="py-8 text-center text-[13px] text-fg-tertiary">
                        Run a transformation to see its output.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-[12px] border border-dashed border-hairline px-6 py-16 text-center text-[13px] text-fg-tertiary">
                  Select or create a transformation.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <TransformationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transformation={editing}
      />
    </div>
  );
}

function PromptPreview({ prompt }: { prompt: string }) {
  const parts = prompt.split(/(\{\{[^}]+\}\})/g).filter(Boolean);
  return (
    <p className="whitespace-pre-wrap">
      {parts.map((part, i) => {
        const isVar = /^\{\{[^}]+\}\}$/.test(part);
        if (!isVar) return <span key={i}>{part}</span>;
        return (
          <span key={i} className="rounded-[4px] bg-[#452324] px-1.5 py-0.5 text-[#ff6363]">
            {part}
          </span>
        );
      })}
    </p>
  );
}
