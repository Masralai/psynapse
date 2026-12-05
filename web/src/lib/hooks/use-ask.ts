"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { askKnowledgeBase } from "@/lib/api/endpoints";
import type { AskModels, StrategyData } from "@/lib/types";

interface AskState {
  isStreaming: boolean;
  strategy: StrategyData | null;
  answers: string[];
  finalAnswer: string | null;
  error: string | null;
}

/**
 * Streams a grounded answer: strategy → individual answers → streamed final
 * answer. Abortable, and guards against setState after unmount.
 */
export function useAsk() {
  const [state, setState] = useState<AskState>({
    isStreaming: false,
    strategy: null,
    answers: [],
    finalAnswer: null,
    error: null,
  });
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const sendAsk = useCallback(
    async (
      question: string,
      models: AskModels,
      options: { notebookIds?: string[] } = {}
    ) => {
      if (!question.trim()) return;

      abortRef.current?.abort();
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      setState({
        isStreaming: true,
        strategy: null,
        answers: [],
        finalAnswer: null,
        error: null,
      });

      try {
        for await (const evt of askKnowledgeBase(question, models, {
          notebookIds: options.notebookIds,
          signal,
        })) {
          if (!mountedRef.current) return;
          switch (evt.type) {
            case "strategy":
              setState((s) => ({
                ...s,
                strategy: {
                  reasoning: evt.reasoning ?? "",
                  searches: evt.searches ?? [],
                },
              }));
              break;
            case "answer":
              setState((s) => ({
                ...s,
                answers: [...s.answers, evt.content ?? ""],
              }));
              break;
            case "final_answer":
              setState((s) => ({
                ...s,
                finalAnswer: (s.finalAnswer ?? "") + (evt.content ?? ""),
              }));
              break;
            case "complete":
              setState((s) => ({
                ...s,
                isStreaming: false,
                finalAnswer: evt.finalAnswer ?? s.finalAnswer,
              }));
              break;
            case "error":
              setState((s) => ({
                ...s,
                isStreaming: false,
                error: evt.message ?? "Stream error",
              }));
              break;
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        if (mountedRef.current) {
          setState((s) => ({
            ...s,
            isStreaming: false,
            error: (err as Error).message || "Something went wrong.",
          }));
        }
      } finally {
        if (mountedRef.current) {
          setState((s) => (s.isStreaming ? { ...s, isStreaming: false } : s));
        }
      }
    },
    []
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState({
      isStreaming: false,
      strategy: null,
      answers: [],
      finalAnswer: null,
      error: null,
    });
  }, []);

  return { ...state, sendAsk, stop, reset };
}
