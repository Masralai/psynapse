"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { ChatMessage } from "@/lib/types";
import { useChat } from "@/lib/hooks/use-chat";
import { ToolStepRow } from "./ToolStepRow";
import { CitationChip } from "./CitationChip";
import { Kbd } from "@/components/ui/kbd";
import { appMotion } from "@/lib/motion";

const SUGGESTIONS = [
  "Summarise the key findings",
  "What are the risks?",
  "Compare the two reports",
  "Generate a study guide",
];

export function ChatPanel({ notebookId }: { notebookId: string }) {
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

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollRef}
        className="scrollbar-slim flex-1 overflow-y-auto px-4 py-6 sm:px-8"
      >
        <div className="reading mx-auto space-y-6">
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-hairline bg-surface-raised/50 px-3 py-1.5 text-[12px] text-fg-secondary transition-colors hover:border-hairline-strong hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-hairline p-3 sm:px-8 sm:py-4">
        <div className="reading mx-auto">
          <div className="flex items-end gap-2 rounded-xl border border-hairline bg-surface-raised/60 p-2 focus-within:border-hairline-strong">
            <span aria-hidden="true" className="mb-1.5 ml-1 shrink-0 font-mono text-[10px] text-fg-tertiary">&gt;</span>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={1}
              placeholder="Ask anything about your sources…"
              className="max-h-32 flex-1 resize-none bg-transparent px-1 py-1.5 text-[14px] text-foreground placeholder:text-fg-tertiary focus:outline-none"
            />
            {isStreaming ? (
              <button
                onClick={stop}
                className="grid size-8 place-items-center rounded-lg bg-white/10 text-foreground hover:bg-white/15"
                aria-label="Stop generating"
              >
                <span className="font-mono text-[10px]">Stop</span>
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!input.trim()}
                className="grid size-8 place-items-center rounded-lg bg-foreground px-2 text-background transition-opacity disabled:opacity-30"
                aria-label="Send"
              >
                <span className="font-mono text-[11px]">Ask</span>
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center gap-1.5 px-1 font-mono text-[10px] text-fg-tertiary">
            <Kbd>⌘</Kbd>
            <Kbd>↵</Kbd>
            <span>to ask</span>
            <span className="ml-auto">Answers cite every source</span>
          </div>
        </div>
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
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-surface-raised px-4 py-2.5 text-[14px] text-fg-secondary">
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
      className="space-y-2"
    >
      {message.toolSteps && message.toolSteps.length > 0 && (
        <div className="space-y-0.5">
          {message.toolSteps.map((step, i) => (
            <ToolStepRow key={step.id} step={step} index={i} />
          ))}
        </div>
      )}
      <AnswerBody message={message} />
    </motion.div>
  );
}

function AnswerBody({ message }: { message: ChatMessage }) {
  const text = message.content;
  const citations = message.citations ?? [];

  // Render text, then append citation chips inline at their markers.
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
    <div className="reading text-[15px] leading-[1.7] text-foreground/90">
      {nodes}
      {message.streaming && (
        <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-coral align-middle" />
      )}
    </div>
  );
}
