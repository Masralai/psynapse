"use client";

import { useCallback, useRef, useState } from "react";
import { ask, type ChatStreamEvent } from "@/lib/api/endpoints";
import { USE_MOCK } from "@/lib/api/client";
import { buildMockConversation } from "@/lib/mock/data";
import type { ChatMessage, Citation, ToolStep } from "@/lib/types";

let idc = 0;
const uid = (p: string) => `${p}-${Date.now()}-${idc++}`;

/**
 * Streams a chat answer. Tool steps resolve first, then tokens append to a
 * live assistant message, then citations settle in. Abortable.
 */
export function useChat(notebookId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    USE_MOCK ? buildMockConversation() : []
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (question: string) => {
      if (!question.trim() || isStreaming) return;

      const userMsg: ChatMessage = {
        id: uid("m"),
        role: "user",
        content: question.trim(),
        timestamp: new Date().toISOString(),
      };
      const assistantId = uid("m");
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        citations: [],
        toolSteps: [],
        streaming: true,
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        for await (const evt of ask(notebookId, question, controller.signal)) {
          applyEvent(evt, assistantId, setMessages);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          const message = err instanceof Error ? err.message : "Something went wrong.";
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, streaming: false, content: m.content || message || "Something went wrong." }
                : m
            )
          );
        }
      } finally {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
        );
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [notebookId, isStreaming]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { messages, isStreaming, send, stop };
}

function applyEvent(
  evt: ChatStreamEvent,
  assistantId: string,
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>
) {
  setMessages((prev) =>
    prev.map((m) => {
      if (m.id !== assistantId) return m;
      switch (evt.type) {
        case "tool": {
          const nextTool: ToolStep = {
            id: uid("t"),
            label: evt.tool?.label ?? "",
            badge: evt.tool?.badge || undefined,
            status: "running",
          };
          // mark previous running steps done, push new one
          const steps = (m.toolSteps ?? []).map((s) => ({ ...s, status: "done" as const }));
          return { ...m, toolSteps: [...steps, nextTool] };
        }
        case "token":
          return { ...m, content: m.content + (evt.content ?? "") };
        case "citations": {
          const citations: Citation[] = evt.citations ?? [];
          return {
            ...m,
            citations,
            toolSteps: (m.toolSteps ?? []).map((s) => ({ ...s, status: "done" as const })),
          };
        }
        case "error":
          return {
            ...m,
            streaming: false,
            content: m.content || evt.message || "Something went wrong.",
            toolSteps: (m.toolSteps ?? []).map((s) => ({ ...s, status: "done" as const })),
          };
        case "done":
          return {
            ...m,
            streaming: false,
            toolSteps: (m.toolSteps ?? []).map((s) => ({ ...s, status: "done" as const })),
          };
        default:
          return m;
      }
    })
  );
}
