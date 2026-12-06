"use client";

import { useState } from "react";
import type { Note, Output } from "@/lib/types";
import { NotesEditor } from "./NotesEditor";
import { cn } from "@/lib/utils";

interface StudioPaneProps {
  outputs: Output[];
  notes: Note[];
}

const ACTIONS = [
  { key: "briefing", label: "Briefing doc", k: "1" },
  { key: "audio", label: "Audio overview", k: "2" },
  { key: "mindmap", label: "Mind map", k: "3" },
  { key: "faq", label: "FAQ", k: "4" },
];

export function StudioPane({ outputs, notes }: StudioPaneProps) {
  const [tab, setTab] = useState<"studio" | "notes">("studio");

  return (
    <aside className="flex h-full w-full flex-col bg-[#040506]">
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
          Studio
        </span>
        <span className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">
          ⌘J
        </span>
      </div>

      <div className="px-4">
        <div className="inline-flex items-center gap-1 rounded-[8px] border border-hairline bg-surface-raised/30 p-0.5">
          {(["studio", "notes"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-[6px] px-2.5 py-1 text-[11px] transition-colors",
                tab === t ? "bg-white/[0.08] text-foreground" : "text-fg-tertiary hover:text-foreground"
              )}
            >
              {t === "studio" ? "Studio" : `Notes${notes.length ? ` ${notes.length}` : ""}`}
            </button>
          ))}
        </div>
      </div>

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {tab === "studio" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              {ACTIONS.map((a) => (
                <button
                  key={a.key}
                  className="flex w-full items-center justify-between rounded-[10px] border border-hairline bg-[#07080a] px-3 py-3 text-left transition-colors hover:border-hairline-strong hover:bg-[#0b0c0e]"
                >
                  <span className="text-[14px] text-foreground">{a.label}</span>
                  <span className="rounded-[5px] border border-[#2f3031] border-b-2 bg-[#111214] px-1.5 py-0.5 font-mono text-[11px] text-fg-tertiary">
                    {a.k}
                  </span>
                </button>
              ))}
            </div>

            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                Saved
              </div>
              {outputs.length > 0 ? (
                <div className="space-y-2">
                  {outputs.map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between rounded-[10px] border border-[#452324]/50 bg-[#07080a] px-3 py-3"
                    >
                      <span className="truncate text-[13px] text-fg-secondary">{o.title}</span>
                      <span className="ml-3 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
                        {o.kind}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[10px] border border-dashed border-hairline px-3 py-4 text-[12px] leading-5 text-fg-tertiary">
                  Generated outputs will appear here. Studio actions are coming next.
                </div>
              )}
            </div>
          </div>
        ) : (
          <NotesEditor initialNotes={notes} />
        )}
      </div>
    </aside>
  );
}
