"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Stop } from "@phosphor-icons/react";
import type { ChatMessage } from "@/lib/types";
import { useChat } from "@/lib/hooks/use-chat";
import { ToolStepRow } from "./ToolStepRow";
import { CitationChip } from "./CitationChip";
import { appMotion } from "@/lib/motion";

interface ChatPanelProps {
  notebookId: string;
  notebookName?: string;
  inContextCount: number;
  onOpenPalette?: () => void;
}

export function ChatPanel({ notebookId, notebookName, inContextCount, onOpenPalette }: ChatPanelProps) {
  const { messages, isStreaming, send, stop } = useChat(notebookId);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const submit = () => {
    if (!input.trim() || isStreaming) return;
    send(input);
    setInput("");
  };

  const showEmpty = messages.length === 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scrollRef} className="scrollbar-slim flex-1 overflow-y-auto px-5 py-8 sm:px-10">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8">
          {showEmpty ? (
            <EmptyState
              notebookName={notebookName}
              inContextCount={inContextCount}
              onAsk={(q) => send(q)}
            />
          ) : (
            messages.map((m) => <MessageBubble key={m.id} message={m} />)
          )}
        </div>
      </div>

      <div className="border-t border-hairline px-5 py-4 sm:px-10 sm:py-5">
        <div className="mx-auto w-full max-w-[760px]">
          <div className="flex items-end gap-3 rounded-[14px] border border-[#2f3031] bg-[#111214] px-4 py-3 focus-within:border-hairline-strong">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  submit();
                }
                if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={1}
              placeholder={inContextCount > 0 ? `Ask the ${inContextCount} active source${inContextCount === 1 ? "" : "s"}…` : "Add sources to context, then ask a question…"}
              className="max-h-40 min-h-[24px] flex-1 resize-none bg-transparent py-1 text-[14px] leading-6 text-foreground placeholder:text-fg-tertiary focus:outline-none"
            />
            <div className="flex shrink-0 items-center gap-2 pb-0.5">
              <span className="hidden font-mono text-[10px] text-fg-tertiary sm:inline">
                ⌘↵
              </span>
              {isStreaming ? (
                <button
                  onClick={stop}
                  className="grid size-8 place-items-center rounded-[8px] bg-white/10 text-foreground transition-colors hover:bg-white/15"
                  aria-label="Stop generating"
                  title="Stop"
                >
                  <Stop className="size-3.5" weight="fill" />
                </button>
              ) : (
                <button
                  onClick={submit}
                  disabled={!input.trim()}
                  className="grid size-8 place-items-center rounded-[8px] bg-[#e6e6e6] text-[#454647] transition-opacity disabled:opacity-30"
                  aria-label="Send"
                  title="Send"
                >
                  <ArrowUp className="size-4" weight="bold" />
                </button>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 px-1 font-mono text-[10px] text-fg-tertiary">
            <span>Answers cite your sources.</span>
            {onOpenPalette && (
              <button onClick={onOpenPalette} className="transition-colors hover:text-foreground">
                Commands <span className="ml-1">⌘K</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  notebookName,
  inContextCount,
  onAsk,
}: {
  notebookName?: string;
  inContextCount: number;
  onAsk: (q: string) => void;
}) {
  const suggestions = useMemo(
    () => [
      "What are the key takeaways across these sources?",
      "Where do the sources disagree?",
      "Summarize the most important evidence.",
      "What should I read next in this notebook?",
    ],
    []
  );

  return (
    <div className="py-10 sm:py-16">
      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
        {notebookName || "Notebook"}
      </div>
      <h2 className="text-[28px] font-normal tracking-[-0.02em] text-foreground sm:text-[34px]">
        Ask your sources.
      </h2>
      <p className="mt-3 max-w-[560px] text-[14px] leading-7 text-fg-tertiary">
        {inContextCount > 0
          ? `I’ll answer using the ${inContextCount} source${inContextCount === 1 ? "" : "s"} currently in context and show citations you can inspect.`
          : "Select sources in the left panel, then ask a question. I’ll keep answers grounded in what’s in context."}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onAsk(s)}
            className="rounded-full border border-hairline bg-surface-raised/40 px-3 py-1.5 text-[12px] text-fg-secondary transition-colors hover:border-hairline-strong hover:text-foreground"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={appMotion.ui}
        className="flex justify-end"
      >
        <div className="max-w-[85%] rounded-[12px] border border-hairline bg-[#111214] px-4 py-2.5 text-[14px] leading-6 text-[#e6e6e6]">
          {message.content}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={appMotion.ui}
      className="space-y-3"
    >
      {message.toolSteps && message.toolSteps.length > 0 && (
        <div className="space-y-1">
          {message.toolSteps.map((step, i) => (
            <ToolStepRow key={step.id} step={step} index={i} />
          ))}
        </div>
      )}
      <div>
        <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-tertiary">
          Answer{message.citations?.length ? ` · ${message.citations.length} source${message.citations.length === 1 ? "" : "s"}` : ""}
        </div>
        <AnswerBody message={message} />
      </div>
    </motion.div>
  );
}

function AnswerBody({ message }: { message: ChatMessage }) {
  const text = message.content;
  const citations = message.citations ?? [];

  const nodes: React.ReactNode[] = [];
  const parts = text.split(/(\[\d+\])/g);
  parts.forEach((part, i) => {
    const m = part.match(/^\[(\d+)\]$/);
    if (m) {
      const cit = citations.find((c) => c.marker === Number(m[1]));
      if (cit) {
        nodes.push(<CitationChip key={`c-${i}`} citation={cit} />);
        return;
      }
    }
    if (part) {
      nodes.push(
        <span key={`t-${i}`}>
          {part.split("\n").map((line, j, arr) => (
            <span key={j}>
              {line}
              {j < arr.length - 1 && <br />}
            </span>
          ))}
        </span>
      );
    }
  });

  return (
    <div className="text-[16px] leading-[1.7] text-[#f2f2f2]">
      {nodes}
      {message.streaming && (
        <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#ff6363] align-middle" />
      )}
    </div>
  );
}
