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
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
          Notes
        </span>
        <span className="font-mono text-[10px] text-fg-tertiary">
          {notes.filter((n) => !n.done).length} open
        </span>
      </div>

      <ul className="space-y-1">
        {notes.map((n) => (
          <li key={n.id}>
            <button
              onClick={() => toggle(n.id)}
              className="group flex w-full items-start gap-2.5 rounded-[8px] px-1.5 py-2 text-left hover:bg-white/[0.03]"
            >
              <span
                className={cn(
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] border font-mono text-[10px] leading-none transition-colors",
                  n.done
                    ? "border-[#59d499] bg-[#59d499]/15 text-[#59d499]"
                    : "border-[#363739] text-transparent group-hover:border-fg-tertiary"
                )}
                aria-hidden="true"
              >
                ✓
              </span>
              <span
                className={cn(
                  "text-[13px] leading-6",
                  n.done ? "text-fg-tertiary line-through" : "text-fg-secondary"
                )}
              >
                {n.title}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[#2f3031] bg-[#111214]/50 px-3 py-2.5">
        <span aria-hidden="true" className="font-mono text-[12px] text-fg-tertiary">+</span>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add a note…"
          className="w-full bg-transparent text-[13px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
        />
      </div>
    </div>
  );
}
