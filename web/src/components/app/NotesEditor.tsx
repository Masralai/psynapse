"use client";

import { useState } from "react";
import type { Note } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NotesEditor({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [draft, setDraft] = useState("");

  const toggle = (id: string) =>
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, done: !n.done } : n))
    );

  const add = () => {
    if (!draft.trim()) return;
    setNotes((prev) => [
      ...prev,
      {
        id: `n-${Date.now()}`,
        notebookId: prev[0]?.notebookId ?? "demo",
        title: draft.trim(),
        done: false,
        updatedAt: new Date().toISOString(),
      },
    ]);
    setDraft("");
  };

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
          Notes
        </span>
        <span className="font-mono text-[10px] text-fg-tertiary">
          {notes.filter((n) => !n.done).length} open
        </span>
      </div>

      <ul className="space-y-0.5">
        {notes.map((n) => (
          <li key={n.id}>
            <button
              onClick={() => toggle(n.id)}
              className="group flex w-full items-start gap-2 rounded-md px-1.5 py-1.5 text-left hover:bg-white/[0.03]"
            >
              <span
                className={cn(
                  "mt-0.5 grid size-3.5 shrink-0 place-items-center rounded border font-mono text-[9px] leading-none transition-colors",
                  n.done
                    ? "border-[var(--ok)] bg-[var(--ok)]/20 text-[var(--ok)]"
                    : "border-hairline-strong text-transparent group-hover:border-fg-tertiary"
                )}
                aria-hidden="true"
              >
                ✓
              </span>
              <span
                className={cn(
                  "text-[12.5px] leading-snug",
                  n.done ? "text-fg-tertiary line-through" : "text-fg-secondary"
                )}
              >
                {n.title}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center gap-1.5 rounded-md border border-hairline bg-background/40 px-2 py-1.5">
        <span aria-hidden="true" className="font-mono text-[11px] text-fg-tertiary">+</span>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add a task…"
          className="w-full bg-transparent text-[12px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
        />
      </div>
    </div>
  );
}
