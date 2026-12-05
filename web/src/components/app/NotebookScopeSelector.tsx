"use client";

import { useState } from "react";
import { ChevronDown, Layers } from "lucide-react";
import { useNotebooks } from "@/lib/hooks/use-workspace";
import { cn } from "@/lib/utils";

/**
 * Multi-select notebook scope for Ask and Search. Empty selection means the
 * whole knowledge base — the default, shown explicitly.
 */
export function NotebookScopeSelector({
  selectedIds,
  onChange,
  disabled,
}: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { data: notebooks = [] } = useNotebooks();

  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id]
    );

  const label =
    selectedIds.length === 0
      ? "Whole knowledge base"
      : selectedIds.length === 1
        ? notebooks.find((n) => n.id === selectedIds[0])?.name ??
          "1 notebook"
        : `${selectedIds.length} notebooks`;

  return (
    <div className="relative">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
        Scope
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-md border border-hairline bg-background/60 px-3 py-2 text-left text-[12px] text-fg-secondary transition-colors hover:text-foreground disabled:opacity-50"
      >
        <Layers className="size-3.5 text-fg-tertiary" />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronDown
          className={cn(
            "size-3.5 text-fg-tertiary transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-md border border-hairline-strong bg-popover shadow-pop">
          <ul className="max-h-56 overflow-y-auto scrollbar-slim p-1">
            <li>
              <button
                type="button"
                onClick={() => onChange([])}
                className={cn(
                  "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] transition-colors",
                  selectedIds.length === 0
                    ? "bg-white/[0.06] text-foreground"
                    : "text-fg-secondary hover:bg-white/[0.03]"
                )}
              >
                <span
                  className={cn(
                    "grid size-3.5 place-items-center rounded-[4px] border",
                    selectedIds.length === 0
                      ? "border-foreground/60 bg-foreground/80"
                      : "border-hairline-strong"
                  )}
                >
                  {selectedIds.length === 0 && (
                    <span className="size-1.5 rounded-[1px] bg-background" />
                  )}
                </span>
                Every notebook
              </button>
            </li>
            {notebooks.map((n) => {
              const checked = selectedIds.includes(n.id);
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => toggle(n.id)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] transition-colors",
                      checked
                        ? "bg-white/[0.06] text-foreground"
                        : "text-fg-secondary hover:bg-white/[0.03]"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-3.5 shrink-0 place-items-center rounded-[4px] border",
                        checked
                          ? "border-foreground/60 bg-foreground/80"
                          : "border-hairline-strong"
                      )}
                    >
                      {checked && (
                        <span className="size-1.5 rounded-[1px] bg-background" />
                      )}
                    </span>
                    <span className="truncate">{n.name}</span>
                    <span className="ml-auto font-mono text-[10px] text-fg-tertiary">
                      {n.sourceCount}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
