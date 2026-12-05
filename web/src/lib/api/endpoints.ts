import { request, requestStream, USE_MOCK } from "./client";
import { streamChunks, streamSSE } from "./sse";
import {
  mockModels,
  mockNotebooks,
  mockOutputs,
  mockRecentlyViewed,
  mockSearchCorpus,
  mockSettings,
  mockAnswer,
  chunksForSource,
  type AnswerFixture,
} from "@/lib/mock/data";
import { mockStore, nextMockId } from "@/lib/mock/store";
import type {
  AskModels,
  AskStreamEvent,
  ChatMessage,
  Chunk,
  Model,
  Notebook,
  Note,
  Output,
  RecentlyViewed,
  SearchRequest,
  SearchResponse,
  SearchResult,
  Settings,
  Source,
  Transformation,
  TransformationInput,
  TransformationRunResult,
  CreateNotebookInput,
  UpdateNotebookInput,
} from "@/lib/types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/*  Queries                                                           */
/* ------------------------------------------------------------------ */

export async function listNotebooks(archived?: boolean): Promise<Notebook[]> {
  if (USE_MOCK) {
    await delay(120);
    const all = mockStore.notebooks();
    return archived === undefined
      ? all
      : all.filter((n) => n.archived === archived);
  }
  const qs = archived === undefined ? "" : `?archived=${archived}`;
  return request<Notebook[]>(`/notebooks${qs}`);
}

export async function getNotebook(id: string): Promise<Notebook> {
  if (USE_MOCK) {
    await delay(80);
    return mockStore.notebooks().find((n) => n.id === id) ?? mockNotebooks[0];
  }
  return request<Notebook>(`/notebooks/${id}`);
}

export async function listSources(notebookId: string): Promise<Source[]> {
  if (USE_MOCK) {
    await delay(140);
    return mockStore.sources().filter((s) => s.notebookId === notebookId);
  }
  return request<Source[]>(`/notebooks/${notebookId}/sources`);
}

export async function listAllSources(): Promise<Source[]> {
  if (USE_MOCK) {
    await delay(100);
    return mockStore.sources();
  }
  return request<Source[]>("/sources");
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
    return mockStore.notes().filter((n) => n.notebookId === notebookId);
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

export async function listRecentlyViewed(limit = 8): Promise<RecentlyViewed[]> {
  if (USE_MOCK) {
    await delay(60);
    return mockRecentlyViewed.slice(0, limit);
  }
  return request<RecentlyViewed[]>(`/recently-viewed?limit=${limit}`);
}

export async function listTransformations(): Promise<Transformation[]> {
  if (USE_MOCK) {
    await delay(90);
    return mockStore.transformations();
  }
  return request<Transformation[]>("/transformations");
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

export async function createNotebook(
  input: CreateNotebookInput
): Promise<Notebook> {
  if (USE_MOCK) {
    await delay(160);
    const now = new Date().toISOString();
    const notebook: Notebook = {
      id: nextMockId("nb"),
      name: input.name.trim(),
      description: input.description?.trim() ?? "",
      archived: false,
      created: now,
      updated: now,
      sourceCount: 0,
      noteCount: 0,
    };
    mockStore.addNotebook(notebook);
    return notebook;
  }
  return request<Notebook>("/notebooks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateNotebook(
  id: string,
  patch: UpdateNotebookInput
): Promise<Notebook> {
  if (USE_MOCK) {
    await delay(120);
    mockStore.updateNotebook(id, patch);
    return mockStore.notebooks().find((n) => n.id === id)!;
  }
  return request<Notebook>(`/notebooks/${id}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

export async function deleteNotebook(id: string): Promise<{ ok: true }> {
  if (USE_MOCK) {
    await delay(140);
    mockStore.removeNotebook(id);
    return { ok: true };
  }
  return request<{ ok: true }>(`/notebooks/${id}`, { method: "DELETE" });
}

export async function getNotebookDeletePreview(
  id: string
): Promise<{ notebookName: string; noteCount: number; exclusiveSourceCount: number; sharedSourceCount: number }> {
  if (USE_MOCK) {
    await delay(60);
    const notebook = mockStore.notebooks().find((n) => n.id === id);
    return {
      notebookName: notebook?.name ?? "Notebook",
      noteCount: notebook?.noteCount ?? 0,
      exclusiveSourceCount: notebook?.sourceCount ?? 0,
      sharedSourceCount: 0,
    };
  }
  return request(`/notebooks/${id}/delete-preview`);
}

export async function createTransformation(
  input: TransformationInput
): Promise<Transformation> {
  if (USE_MOCK) {
    await delay(140);
    const now = new Date().toISOString();
    const transformation: Transformation = {
      id: nextMockId("t"),
      name: input.name.trim(),
      title: input.title.trim(),
      description: input.description.trim(),
      prompt: input.prompt.trim(),
      applyDefault: input.applyDefault ?? false,
      modelId: input.modelId ?? null,
      created: now,
      updated: now,
    };
    mockStore.addTransformation(transformation);
    return transformation;
  }
  return request<Transformation>("/transformations", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTransformation(
  id: string,
  patch: Partial<TransformationInput>
): Promise<Transformation> {
  if (USE_MOCK) {
    await delay(120);
    mockStore.updateTransformation(id, patch);
    return mockStore.transformations().find((t) => t.id === id)!;
  }
  return request<Transformation>(`/transformations/${id}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

export async function deleteTransformation(id: string): Promise<{ ok: true }> {
  if (USE_MOCK) {
    await delay(120);
    mockStore.removeTransformation(id);
    return { ok: true };
  }
  return request<{ ok: true }>(`/transformations/${id}`, { method: "DELETE" });
}

export async function runTransformation(
  transformationId: string,
  inputText: string
): Promise<TransformationRunResult> {
  if (USE_MOCK) {
    await delay(500);
    const transformation = mockStore
      .transformations()
      .find((t) => t.id === transformationId);
    const trimmed = inputText.trim();
    const preview = trimmed.length > 90 ? `${trimmed.slice(0, 90)}…` : trimmed;
    return {
      transformationId,
      modelId: transformation?.modelId ?? null,
      output:
        `${transformation?.title ?? "Result"}\n\n` +
        `Applied “${transformation?.prompt ?? "prompt"}” to the input.\n\n` +
        `Input excerpt: ${preview || "(empty)"}\n\n` +
        `1. The source centres its argument on verifiability and citation coverage.\n` +
        `2. Numbers are preserved verbatim so claims stay auditable.\n` +
        `3. The weakest point is the sample size behind the adoption projection.`,
    };
  }
  return request<TransformationRunResult>("/transformations/execute", {
    method: "POST",
    body: JSON.stringify({ transformationId, inputText }),
  });
}

/* ------------------------------------------------------------------ */
/*  Search                                                            */
/* ------------------------------------------------------------------ */

export async function search(
  params: SearchRequest
): Promise<SearchResponse> {
  if (USE_MOCK) {
    await delay(260);
    return mockSearch(params);
  }
  return request<SearchResponse>("/search", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

function mockSearch(params: SearchRequest): SearchResponse {
  const terms = params.query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 1);
  const scope = params.notebookIds?.length ? new Set(params.notebookIds) : null;

  const results: SearchResult[] = [];
  for (const doc of mockSearchCorpus) {
    if (doc.kind === "source" && !params.searchSources) continue;
    if (doc.kind === "note" && !params.searchNotes) continue;
    if (scope && !scope.has(doc.notebookId)) continue;

    const haystack = `${doc.title} ${doc.body}`.toLowerCase();
    const hits = terms.filter((t) => haystack.includes(t));
    if (terms.length && hits.length === 0) continue;

    const coverage = terms.length ? hits.length / terms.length : 0.4;
    // Vectors find semantically-near items; text favours literal coverage.
    const score =
      params.type === "vector"
        ? Math.min(0.99, 0.35 + coverage * 0.6)
        : Math.min(0.99, 0.25 + coverage * 0.7);
    if (score < params.minimumScore) continue;

    results.push({
      id: `${doc.kind}:${doc.id}`,
      title: doc.title,
      finalScore: Number(score.toFixed(2)),
      similarity: params.type === "vector" ? Number(score.toFixed(2)) : undefined,
      matches: hits.length
        ? [`…${doc.body}…`]
        : undefined,
    });
  }

  results.sort((a, b) => b.finalScore - a.finalScore);
  return {
    results: results.slice(0, params.limit),
    totalCount: results.length,
    searchType: params.type,
  };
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
  for (const step of mockAnswer.toolSteps) {
    await delay(420);
    if (signal?.aborted) return;
    yield { type: "tool", tool: step };
  }
  await delay(200);
  if (signal?.aborted) return;

  for await (const chunk of streamChunks(mockAnswer.content, {
    chunkSize: 22,
    delayMs: 16,
  })) {
    if (signal?.aborted) return;
    yield { type: "token", content: chunk };
  }

  await delay(120);
  yield { type: "citations", citations: mockAnswer.citations };
  yield { type: "done" };
}

/* ------------------------------------------------------------------ */
/*  Ask — multi-model, streamed as strategy → answers → final          */
/* ------------------------------------------------------------------ */

export async function* askKnowledgeBase(
  question: string,
  models: AskModels,
  options: { notebookIds?: string[]; signal?: AbortSignal } = {}
): AsyncGenerator<AskStreamEvent, void, unknown> {
  if (USE_MOCK) {
    yield* mockAskKB(question, models, options.signal);
    return;
  }

  const res = await requestStream("/search/ask", {
    method: "POST",
    body: JSON.stringify({
      question,
      strategyModel: models.strategy,
      answerModel: models.answer,
      finalAnswerModel: models.finalAnswer,
      ...(options.notebookIds?.length
        ? { notebookIds: options.notebookIds }
        : {}),
    }),
    signal: options.signal,
  });
  for await (const evt of streamSSE<AskStreamEvent>(res)) {
    yield evt;
  }
}

async function* mockAskKB(
  question: string,
  models: AskModels,
  signal?: AbortSignal
): AsyncGenerator<AskStreamEvent, void, unknown> {
  await delay(520);
  if (signal?.aborted) return;
  yield {
    type: "strategy",
    reasoning:
      "The question spans two claims — adoption drivers and verification — so I will search for both and reconcile them against the primary sources.",
    searches: [
      {
        term: "why teams adopt citation-backed RAG",
        instructions: "Prefer first-party reports and the annual report.",
      },
      {
        term: "hallucination reduction evidence",
        instructions: "Look for measured rates and evaluation coverage.",
      },
      {
        term: "auditability buying criteria",
        instructions: "Ground the adoption projection in a named analyst.",
      },
    ],
  };

  const answers = [
    "Retrieval cut hallucination by 38% year over year and pushed citation coverage to 94% on internal evals — verifiability is the stated reason teams adopt.",
    "Analysts put citation-backed generation at 60% of enterprise knowledge workflows by 2027, up from 12%, with auditability as the leading buying criterion.",
  ];
  for (const content of answers) {
    await delay(360);
    if (signal?.aborted) return;
    yield { type: "answer", content };
  }

  await delay(400);
  if (signal?.aborted) return;

  const finalAnswer =
    `Teams adopt citation-backed retrieval because it makes answers **checkable**. ` +
    `The annual report ties a **38%** drop in hallucination to retrieval and reports ` +
    `**94%** citation coverage on internal evals [1]. Analysts project enterprise ` +
    `adoption rising from **12%** to **60%** by 2027, with auditability as the top ` +
    `buying criterion [2].\n\n` +
    `The design lesson is consistent across sources: trust is a property of the whole ` +
    `pipeline — data, retrieval, answer and verification — not a feature bolted on at ` +
    `the end [3].\n\n` +
    `_Models: strategy ${models.strategy}, answer ${models.answer}, final ${models.finalAnswer}._`;

  for await (const chunk of streamChunks(finalAnswer, {
    chunkSize: 28,
    delayMs: 12,
  })) {
    if (signal?.aborted) return;
    yield { type: "final_answer", content: chunk };
  }

  yield { type: "complete", finalAnswer };
}
