import { request, requestStream, USE_MOCK } from "./client";
import { streamChunks, streamSSE } from "./sse";
import {
  mockModels,
  mockNotebooks,
  mockNotes,
  mockOutputs,
  mockSettings,
  mockSources,
  mockAnswer,
  chunksForSource,
  type AnswerFixture,
} from "@/lib/mock/data";
import type {
  ChatMessage,
  Chunk,
  Model,
  Notebook,
  Note,
  Output,
  Settings,
  Source,
} from "@/lib/types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/*  Queries                                                           */
/* ------------------------------------------------------------------ */

export async function listNotebooks(): Promise<Notebook[]> {
  if (USE_MOCK) {
    await delay(120);
    return mockNotebooks;
  }
  return request<Notebook[]>("/notebooks");
}

export async function getNotebook(id: string): Promise<Notebook> {
  if (USE_MOCK) {
    await delay(80);
    return mockNotebooks.find((n) => n.id === id) ?? mockNotebooks[0];
  }
  return request<Notebook>(`/notebooks/${id}`);
}

export async function listSources(notebookId: string): Promise<Source[]> {
  if (USE_MOCK) {
    await delay(140);
    return mockSources.filter((s) => s.notebookId === notebookId);
  }
  return request<Source[]>(`/notebooks/${notebookId}/sources`);
}

export async function getChunks(sourceId: string): Promise<Chunk[]> {
  if (USE_MOCK) {
    await delay(80);
    return chunksForSource(sourceId);
  }
  return request<Chunk[]>(`/sources/${sourceId}/chunks`);
}

export async function listOutputs(notebookId: string): Promise<Output[]> {
  if (USE_MOCK) {
    await delay(90);
    return mockOutputs.filter((o) => o.notebookId === notebookId);
  }
  return request<Output[]>(`/notebooks/${notebookId}/outputs`);
}

export async function listNotes(notebookId: string): Promise<Note[]> {
  if (USE_MOCK) {
    await delay(70);
    return mockNotes.filter((n) => n.notebookId === notebookId);
  }
  return request<Note[]>(`/notebooks/${notebookId}/notes`);
}

export async function listModels(): Promise<Model[]> {
  if (USE_MOCK) {
    await delay(40);
    return mockModels;
  }
  return request<Model[]>("/models");
}

export async function getSettings(): Promise<Settings> {
  if (USE_MOCK) {
    await delay(40);
    return mockSettings;
  }
  return request<Settings>("/settings");
}

/* ------------------------------------------------------------------ */
/*  Mutations                                                         */
/* ------------------------------------------------------------------ */

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  if (USE_MOCK) {
    await delay(120);
    return { ...mockSettings, ...patch };
  }
  return request<Settings>("/settings", {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

export async function toggleSourceInContext(
  sourceId: string,
  inContext: boolean
): Promise<{ ok: true }> {
  if (USE_MOCK) {
    await delay(40);
    return { ok: true };
  }
  return request<{ ok: true }>(`/sources/${sourceId}/context`, {
    method: "PUT",
    body: JSON.stringify({ inContext }),
  });
}

/* ------------------------------------------------------------------ */
/*  Chat — streaming                                                  */
/* ------------------------------------------------------------------ */

export interface ChatStreamEvent {
  type: "token" | "tool" | "citations" | "done" | "error";
  content?: string;
  tool?: AnswerFixture["toolSteps"][number];
  citations?: ChatMessage["citations"];
  message?: string;
}

/**
 * Ask a question and stream the answer. Mock simulates tool-steps + token
 * chunks; real mode hits the Rust SSE endpoint and maps its events.
 */
export async function* ask(
  notebookId: string,
  question: string,
  signal?: AbortSignal
): AsyncGenerator<ChatStreamEvent, void, unknown> {
  if (USE_MOCK) {
    yield* mockAsk(question, signal);
    return;
  }

  const res = await requestStream(`/notebooks/${notebookId}/chat`, {
    method: "POST",
    body: JSON.stringify({ message: question }),
    signal,
  });
  for await (const evt of streamSSE<{
    type: string;
    content?: string;
    data?: { sources?: string[]; insights?: string[]; notes?: string[] };
  }>(res)) {
    if (evt.type === "user_message") continue;
    if (evt.type === "ai_message") {
      yield { type: "token", content: evt.content ?? "" };
    } else if (evt.type === "complete") {
      yield { type: "done" };
    } else if (evt.type === "error") {
      yield { type: "error", message: evt.content ?? "Stream error" };
    }
  }
}

async function* mockAsk(
  _question: string,
  signal?: AbortSignal
): AsyncGenerator<ChatStreamEvent, void, unknown> {
  // 1. tool steps resolve in sequence
  for (const step of mockAnswer.toolSteps) {
    await delay(420);
    if (signal?.aborted) return;
    yield { type: "tool", tool: step };
  }
  await delay(200);
  if (signal?.aborted) return;

  // 2. stream the answer token-by-token
  for await (const chunk of streamChunks(mockAnswer.content, {
    chunkSize: 22,
    delayMs: 16,
  })) {
    if (signal?.aborted) return;
    yield { type: "token", content: chunk };
  }

  // 3. settle citations, then done
  await delay(120);
  yield { type: "citations", citations: mockAnswer.citations };
  yield { type: "done" };
}
