"use client";

import { cn } from "@/lib/utils";

export interface PillTabItem {
  value: string;
  label: string;
  /** Optional mono sub-label / count. */
  hint?: React.ReactNode;
}

interface PillTabsProps {
  items: PillTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  size?: "sm" | "md";
}

/**
 * Raycast-style pill tab switcher. Active tab floats on a raised pill.
 */
export function PillTabs({
  items,
  value,
  onValueChange,
  className,
  size = "md",
}: PillTabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-hairline bg-surface-raised/70 p-1 backdrop-blur",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(item.value)}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-full font-medium transition-colors duration-150",
              size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm",
              active
                ? "bg-card text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "text-fg-secondary hover:text-foreground"
            )}
          >
            {item.label}
            {item.hint != null && (
              <span className="font-mono text-[10px] text-fg-tertiary">
                {item.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
