"use client";

import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import type { ToolStep } from "@/lib/types";
import { appMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A single agent tool-call row: "Searching 12 sources · [12]" resolving to a
 * check. Rows slide + fade in with a tight stagger.
 */
export function ToolStepRow({
  step,
  index = 0,
}: {
  step: ToolStep;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...appMotion.ui, delay: index * appMotion.listStagger }}
      className="flex items-center gap-2 py-0.5 text-[13px] text-fg-secondary"
    >
      <span className="grid size-4 place-items-center">
        {step.status === "running" ? (
          <Loader2 className="size-3.5 animate-spin text-coral" />
        ) : (
          <Check className="size-3.5 text-[var(--ok)]" />
        )}
      </span>
      <span className={cn(step.status === "done" && "text-fg-tertiary")}>
        {step.label}
      </span>
      {step.badge && (
        <span className="rounded-full border border-hairline bg-surface-raised px-1.5 font-mono text-[10px] text-fg-tertiary tabular">
          {step.badge}
        </span>
      )}
    </motion.div>
  );
}
