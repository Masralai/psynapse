"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type CodeBlockProps = {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
};

export function CodeBlock({
  code,
  language = "bash",
  filename,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable in non-secure contexts.
    }
  };

  return (
    <div
      className={cn(
        "not-prose my-5 overflow-hidden rounded-lg border border-hairline bg-ink",
        className
      )}
    >
      <div className="flex items-center gap-2 border-b border-hairline px-3 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
          {filename ?? language}
        </span>
        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex items-center rounded-md border border-hairline px-2 py-1 font-mono text-[10px] text-fg-tertiary transition-colors hover:text-foreground"
          aria-label="Copy code"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[12px] leading-relaxed text-ash">
        <code>{code}</code>
      </pre>
    </div>
  );
}
