"use client";

import { StatusDot } from "./StatusDot";

interface StatusBarProps {
  model: string;
  chunkCount: number;
  chunkLabel?: string;
  indexStatus: "indexed" | "processing" | "queued" | "failed";
}

export function StatusBar({ model, chunkCount, chunkLabel = "chunks", indexStatus }: StatusBarProps) {
  return (
    <footer className="flex h-8 shrink-0 items-center gap-4 border-t border-hairline bg-[#040506] px-4 font-mono text-[10px] text-fg-tertiary">
      <span className="truncate">{model}</span>
      <span className="text-[#2f3031]">·</span>
      <span>{chunkCount.toLocaleString()} {chunkLabel}</span>
      <span className="ml-auto">
        <StatusDot status={indexStatus} withLabel />
      </span>
    </footer>
  );
}
