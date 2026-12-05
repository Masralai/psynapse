"use client";

import type { Note, Output } from "@/lib/types";
import { OutputCard } from "./OutputCard";
import { NotesEditor } from "./NotesEditor";
import { PillTabs } from "@/components/common/PillTabs";
import { useState } from "react";

interface StudioPaneProps {
  outputs: Output[];
  notes: Note[];
}

export function StudioPane({ outputs, notes }: StudioPaneProps) {
  const [tab, setTab] = useState("outputs");

  return (
    <aside className="flex h-full w-full flex-col bg-surface-raised/30">
      <div className="flex items-center justify-between p-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
          Studio
        </span>
        <PillTabs
          size="sm"
          value={tab}
          onValueChange={setTab}
          items={[
            { value: "outputs", label: "Outputs", hint: outputs.length },
            { value: "notes", label: "Notes", hint: notes.length },
          ]}
        />
      </div>

      <div className="scrollbar-slim flex-1 overflow-y-auto px-3 pb-4">
        {tab === "outputs" ? (
          <div className="grid gap-2">
            {outputs.map((o) => (
              <OutputCard key={o.id} output={o} />
            ))}
          </div>
        ) : (
          <NotesEditor initialNotes={notes} />
        )}
      </div>
    </aside>
  );
}
