"use client";

import { StatusDot } from "./StatusDot";

interface StatusBarProps {
  model: string;
  chunkCount: number;
  indexStatus: "indexed" | "processing" | "queued" | "failed";
}

/** Replaces any usage meter: active model · indexed chunks · index status. */
export function StatusBar({ model, chunkCount, indexStatus }: StatusBarProps) {
  return (
    <footer className="flex h-7 shrink-0 items-center gap-4 border-t border-hairline bg-surface-raised/50 px-3 font-mono text-[10px] text-fg-tertiary">
      <span>{model}</span>
      <span>{chunkCount.toLocaleString()} chunks</span>
      <span className="ml-auto">
        <StatusDot status={indexStatus} withLabel />
      </span>
    </footer>
  );
}
