"use client";

import { Cpu, Database, Activity } from "lucide-react";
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
      <span className="flex items-center gap-1.5">
        <Cpu className="size-3" />
        {model}
      </span>
      <span className="flex items-center gap-1.5">
        <Database className="size-3" />
        {chunkCount.toLocaleString()} chunks
      </span>
      <span className="ml-auto flex items-center gap-1.5">
        <Activity className="size-3" />
        <StatusDot status={indexStatus} withLabel />
      </span>
    </footer>
  );
}
