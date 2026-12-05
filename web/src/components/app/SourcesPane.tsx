"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, X } from "lucide-react";
import type { Source } from "@/lib/types";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import { SourceIcon } from "./SourceIcon";
import { StatusDot } from "./StatusDot";
import { appMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SourcesPaneProps {
  sources: Source[];
  onClose?: () => void;
}

export function SourcesPane({ sources, onClose }: SourcesPaneProps) {
  const [query, setQuery] = useState("");
  const activeId = useWorkspaceStore((s) => s.activeSourceId);
  const setActiveSource = useWorkspaceStore((s) => s.setActiveSource);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? sources.filter((s) => s.title.toLowerCase().includes(q))
      : sources;
  }, [sources, query]);

  const indexedCount = sources.filter((s) => s.status === "indexed").length;

  return (
    <aside className="flex h-full w-full flex-col bg-surface-raised/30">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
          Sources
        </span>
        <span className="font-mono text-[10px] text-fg-tertiary">
          {indexedCount}/{sources.length}
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto rounded p-1 text-fg-tertiary hover:text-foreground"
            aria-label="Collapse sources"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="px-2">
        <div className="flex items-center gap-2 rounded-md border border-hairline bg-background/60 px-2 py-1.5">
          <Search className="size-3.5 text-fg-tertiary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sources"
            className="w-full bg-transparent text-[12px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
          />
        </div>
      </div>

      <ul className="scrollbar-slim mt-2 flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {filtered.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...appMotion.ui, delay: Math.min(i * appMotion.listStagger, 0.2) }}
          >
            <SourceRow
              source={s}
              active={s.id === activeId}
              onClick={() => setActiveSource(s.id)}
            />
          </motion.li>
        ))}
        {filtered.length === 0 && (
          <li className="px-2 py-6 text-center text-[12px] text-fg-tertiary">
            No sources match.
          </li>
        )}
      </ul>

      <div className="border-t border-hairline p-2">
        <button className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-[12px] text-coral transition-colors hover:bg-coral-tint">
          <Plus className="size-3.5" /> Add source
        </button>
      </div>
    </aside>
  );
}

function SourceRow({
  source,
  active,
  onClick,
}: {
  source: Source;
  active: boolean;
  onClick: () => void;
}) {
  const meta = formatMeta(source);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors",
        active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
      )}
    >
      <SourceIcon type={source.type} className="size-3.5" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12px] text-fg-secondary group-hover:text-foreground">
          {source.title}
        </span>
        {meta && (
          <span className="block truncate font-mono text-[10px] text-fg-tertiary">
            {meta}
          </span>
        )}
      </span>
      {source.status === "processing" ? (
        <span className="font-mono text-[10px] text-[var(--warn)]">
          {source.progress}%
        </span>
      ) : (
        <StatusDot status={source.status} />
      )}
    </div>
  );
}

function formatMeta(s: Source): string {
  const parts: string[] = [];
  if (s.meta.pages) parts.push(`${s.meta.pages} pages`);
  if (s.meta.words) parts.push(`${s.meta.words} words`);
  if (s.meta.durationSec)
    parts.push(`${Math.round(s.meta.durationSec / 60)} min`);
  if (s.meta.sizeKb) parts.push(`${(s.meta.sizeKb / 1024).toFixed(1)} MB`);
  return parts.join(" · ");
}
