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
  const rows = await request<ApiNotebook[]>(`/notebooks${qs}`);
  return rows.map(mapNotebook);
}

export async function getNotebook(id: string): Promise<Notebook> {
  if (USE_MOCK) {
    await delay(80);
    return mockStore.notebooks().find((n) => n.id === id) ?? mockNotebooks[0];
  }
  const row = await request<ApiNotebook>(`/notebooks/${encodeURIComponent(id)}`);
  return mapNotebook(row);
}

type ApiNotebook = {
  id: string;
  name: string;
  description: string;
  archived: boolean;
  created: string;
  updated: string;
  source_count: number;
  note_count: number;
};

type ApiSource = {
  id: string;
  title?: string | null;
  asset?: { url?: string | null; file_path?: string | null } | null;
  status?: string | null;
  created?: string | null;
  updated?: string | null;
  embedded?: boolean;
  embedded_chunks?: number;
  notebooks?: string[] | null;
};

type ApiNote = {
  id: string;
  title?: string | null;
  content?: string | null;
  created: string;
  updated: string;
};

function mapNotebook(n: ApiNotebook): Notebook {
  return {
    id: n.id,
    name: n.name,
    description: n.description ?? "",
    archived: !!n.archived,
    created: n.created,
    updated: n.updated,
    sourceCount: n.source_count ?? 0,
    noteCount: n.note_count ?? 0,
  };
}

function inferSourceType(source: ApiSource): Source["type"] {
  const url = source.asset?.url?.toLowerCase() ?? "";
  const file = source.asset?.file_path?.toLowerCase() ?? "";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
  if (file.endsWith(".mp3") || file.endsWith(".wav") || file.endsWith(".m4a") || file.endsWith(".ogg")) return "audio";
  if (file.endsWith(".pdf")) return "pdf";
  if (url) return "web";
  if (file) return "pdf";
  return "note";
}

function mapSource(source: ApiSource, notebookId?: string): Source {
  const filePath = source.asset?.file_path ?? undefined;
  const origin =
    source.asset?.url ??
    (filePath ? filePath.split("/").pop() || undefined : undefined);
  const statusRaw = (source.status ?? "").toLowerCase();
  const status: Source["status"] =
    statusRaw === "completed" || source.embedded
      ? "indexed"
      : statusRaw === "running" || statusRaw === "processing"
        ? "processing"
        : statusRaw === "queued" || statusRaw === "new"
          ? "queued"
          : statusRaw === "failed"
            ? "failed"
            : "indexed";
  return {
    id: source.id,
    notebookId: notebookId ?? source.notebooks?.[0] ?? "",
    type: inferSourceType(source),
    title: source.title || "Untitled source",
    origin,
    status,
    meta: source.embedded_chunks ? { words: source.embedded_chunks } : {},
    inContext: true,
    addedAt: source.created ?? source.updated ?? new Date().toISOString(),
  };
}

function mapNote(note: ApiNote, notebookId: string): Note {
  return {
    id: note.id,
    notebookId,
    title: note.title || (note.content ? note.content.slice(0, 60) : "Untitled note"),
    done: false,
    updatedAt: note.updated ?? note.created,
  };
}

export async function listSources(notebookId: string): Promise<Source[]> {
  if (USE_MOCK) {
    await delay(140);
    return mockStore.sources().filter((s) => s.notebookId === notebookId);
  }
  const rows = await request<any[]>(`/sources?notebook_id=${encodeURIComponent(notebookId)}`);
  return rows.map((r) => mapSource(r, notebookId));
}

export async function listAllSources(): Promise<Source[]> {
  if (USE_MOCK) {
    await delay(100);
    return mockStore.sources();
  }
  const rows = await request<any[]>("/sources");
  return rows.map((r) => mapSource(r));
}

export async function getChunks(sourceId: string): Promise<Chunk[]> {
  if (USE_MOCK) {
    await delay(80);
    return chunksForSource(sourceId);
  }
  const rows = await request<any[]>(`/sources/${encodeURIComponent(sourceId)}/chunks`);
  return rows.map((r) => ({
    id: r.id,
    sourceId: r.sourceId ?? r.source_id ?? sourceId,
    ref: r.ref ?? "chunk",
    page: r.page,
    text: r.text ?? "",
  }));
}

export async function listOutputs(notebookId: string): Promise<Output[]> {
  if (USE_MOCK) {
    await delay(90);
    return mockOutputs.filter((o) => o.notebookId === notebookId);
  }
  const rows = await request<any[]>(`/notebooks/${encodeURIComponent(notebookId)}/outputs`);
  return (rows ?? []).map((r: any) => ({
    id: r.id,
    notebookId,
    kind: r.kind ?? "summary",
    title: r.title ?? "Output",
    preview: r.preview ?? "",
    updatedAt: r.updatedAt ?? r.updated_at ?? new Date().toISOString(),
    durationSec: r.durationSec,
  }));
}

export async function listNotes(notebookId: string): Promise<Note[]> {
  if (USE_MOCK) {
    await delay(70);
    return mockStore.notes().filter((n) => n.notebookId === notebookId);
  }
  const rows = await request<any[]>(`/notes?notebook_id=${encodeURIComponent(notebookId)}`);
  return rows.map((r) => mapNote(r, notebookId));
}

type ApiModel = {
  id: string;
  name: string;
  provider: string;
  type: string;
  credential?: string | null;
  created?: string;
  updated?: string;
};

type ApiProviderInfo = {
  name: string;
  display_name: string;
  modalities: string[];
  docs_url?: string | null;
  env_configured: boolean;
  default_api_version?: string | null;
};

type ApiCredential = {
  id: string;
  name: string;
  provider: string;
  modalities: string[];
  base_url?: string | null;
  endpoint?: string | null;
  api_version?: string | null;
  endpoint_llm?: string | null;
  endpoint_embedding?: string | null;
  endpoint_stt?: string | null;
  endpoint_tts?: string | null;
  project?: string | null;
  location?: string | null;
  credentials_path?: string | null;
  has_api_key: boolean;
  created: string;
  updated: string;
  model_count: number;
  decryption_error?: string | null;
};

type ApiDefaultModels = {
  default_chat_model?: string | null;
  default_transformation_model?: string | null;
  large_context_model?: string | null;
  default_text_to_speech_model?: string | null;
  default_speech_to_text_model?: string | null;
  default_embedding_model?: string | null;
  default_tools_model?: string | null;
};

function mapModel(m: ApiModel): Model {
  return {
    id: m.id,
    provider: m.provider,
    label: m.name,
    type: m.type as Model["type"],
    credential: m.credential ?? null,
  };
}

function mapProvider(p: ApiProviderInfo): import("@/lib/types").ProviderInfo {
  return {
    name: p.name,
    displayName: p.display_name,
    modalities: p.modalities ?? [],
    docsUrl: p.docs_url ?? null,
    envConfigured: !!p.env_configured,
    defaultApiVersion: p.default_api_version ?? null,
  };
}

function mapCredential(c: ApiCredential): import("@/lib/types").Credential {
  return {
    id: c.id,
    name: c.name,
    provider: c.provider,
    modalities: c.modalities ?? [],
    baseUrl: c.base_url ?? null,
    endpoint: c.endpoint ?? null,
    apiVersion: c.api_version ?? null,
    hasApiKey: !!c.has_api_key,
    created: c.created,
    updated: c.updated,
    modelCount: c.model_count ?? 0,
    decryptionError: c.decryption_error ?? null,
  };
}

function mapDefaultModels(d: ApiDefaultModels): import("@/lib/types").DefaultModels {
  return {
    defaultChatModel: d.default_chat_model ?? null,
    defaultTransformationModel: d.default_transformation_model ?? null,
    largeContextModel: d.large_context_model ?? null,
    defaultTextToSpeechModel: d.default_text_to_speech_model ?? null,
    defaultSpeechToTextModel: d.default_speech_to_text_model ?? null,
    defaultEmbeddingModel: d.default_embedding_model ?? null,
    defaultToolsModel: d.default_tools_model ?? null,
  };
}

export async function listModels(type?: string): Promise<Model[]> {
  if (USE_MOCK) {
    await delay(40);
    return type ? mockModels.filter((m) => (m.type ?? "language") === type) : mockModels;
  }
  const qs = type ? `?type=${encodeURIComponent(type)}` : "";
  const rows = await request<ApiModel[]>(`/models${qs}`);
  return rows.map(mapModel);
}

export async function listProviders(): Promise<import("@/lib/types").ProviderInfo[]> {
  if (USE_MOCK) {
    await delay(40);
    return [
      { name: "openai", displayName: "OpenAI", modalities: ["language","embedding","text_to_speech","speech_to_text"], docsUrl: null, envConfigured: false },
      { name: "anthropic", displayName: "Anthropic", modalities: ["language"], docsUrl: null, envConfigured: false },
      { name: "google", displayName: "Google", modalities: ["language","embedding"], docsUrl: null, envConfigured: false },
      { name: "ollama", displayName: "Ollama", modalities: ["language","embedding"], docsUrl: null, envConfigured: false },
    ];
  }
  const rows = await request<ApiProviderInfo[]>("/providers");
  return rows.map(mapProvider);
}

export async function listCredentials(provider?: string): Promise<import("@/lib/types").Credential[]> {
  if (USE_MOCK) {
    await delay(60);
    return [];
  }
  const qs = provider ? `?provider=${encodeURIComponent(provider)}` : "";
  const rows = await request<ApiCredential[]>(`/credentials${qs}`);
  return rows.map(mapCredential);
}

export async function createCredential(input: {
  name: string;
  provider: string;
  modalities?: string[];
  api_key?: string;
  base_url?: string;
  endpoint?: string;
  api_version?: string;
}): Promise<import("@/lib/types").Credential> {
  if (USE_MOCK) {
    await delay(120);
    return { id: nextMockId("cred"), name: input.name, provider: input.provider, modalities: input.modalities ?? ["language"], hasApiKey: !!input.api_key, created: new Date().toISOString(), updated: new Date().toISOString(), modelCount: 0 };
  }
  const row = await request<ApiCredential>("/credentials", { method: "POST", body: JSON.stringify(input) });
  return mapCredential(row);
}

export async function deleteCredential(id: string): Promise<{ ok: true }> {
  if (USE_MOCK) {
    await delay(80);
    return { ok: true };
  }
  await request(`/credentials/${encodeURIComponent(id)}`, { method: "DELETE" });
  return { ok: true };
}

export async function testCredential(id: string): Promise<{ provider: string; success: boolean; message: string }> {
  if (USE_MOCK) {
    await delay(400);
    return { provider: "mock", success: true, message: "Connection successful" };
  }
  return request(`/credentials/${encodeURIComponent(id)}/test`, { method: "POST" });
}

export async function discoverCredentialModels(id: string): Promise<{ credential_id: string; provider: string; discovered: Array<{ name: string; provider: string; model_type?: string; description?: string }> }> {
  if (USE_MOCK) {
    await delay(500);
    return { credential_id: id, provider: "mock", discovered: [] };
  }
  return request(`/credentials/${encodeURIComponent(id)}/discover`, { method: "POST" });
}

export async function registerCredentialModels(credentialId: string, models: Array<{ name: string; provider: string; model_type: string }>): Promise<{ created: number; existing: number }> {
  if (USE_MOCK) {
    await delay(200);
    return { created: models.length, existing: 0 };
  }
  return request(`/credentials/${encodeURIComponent(credentialId)}/register-models`, {
    method: "POST",
    body: JSON.stringify({ models }),
  });
}

export async function getDefaultModels(): Promise<import("@/lib/types").DefaultModels> {
  if (USE_MOCK) {
    await delay(40);
    return { defaultChatModel: "gpt-4o", defaultEmbeddingModel: null };
  }
  const row = await request<ApiDefaultModels>("/models/defaults");
  return mapDefaultModels(row);
}

export async function updateDefaultModels(patch: Partial<Record<string, string | null>>): Promise<import("@/lib/types").DefaultModels> {
  if (USE_MOCK) {
    await delay(80);
    return { defaultChatModel: (patch.default_chat_model as string) ?? "gpt-4o" };
  }
  const row = await request<ApiDefaultModels>("/models/defaults", { method: "PUT", body: JSON.stringify(patch) });
  return mapDefaultModels(row);
}

export async function autoAssignDefaults(): Promise<{ assigned: Record<string,string>; skipped: string[]; missing: string[] }> {
  if (USE_MOCK) {
    await delay(120);
    return { assigned: {}, skipped: [], missing: [] };
  }
  return request("/models/auto-assign", { method: "POST" });
}

export async function getCredentialsStatus(): Promise<any> {
  if (USE_MOCK) {
    await delay(40);
    return { encryption_configured: true, providers: {} };
  }
  return request("/credentials/status");
}

export async function getSettings(): Promise<Settings> {
  if (USE_MOCK) {
    await delay(40);
    return mockSettings;
  }
  // Backend /settings is content-processing settings; web settings panel uses credentials/models.
  // Keep a safe shape for callers that still read it.
  const defaults = await getDefaultModels().catch(() => ({} as any));
  const models = await listModels().catch(() => []);
  const chat = models.find((m) => m.id === defaults.defaultChatModel);
  const embed = models.find((m) => m.id === defaults.defaultEmbeddingModel);
  return {
    provider: chat?.provider ?? "",
    chatModel: chat?.label ?? "",
    chatModelId: chat?.id ?? defaults.defaultChatModel ?? "",
    chatModelLabel: chat?.label ?? "",
    embeddingModel: embed?.label ?? "",
    embeddingModelId: embed?.id ?? defaults.defaultEmbeddingModel ?? "",
    embeddingModelLabel: embed?.label ?? "",
    apiKey: "",
    chunkSize: 800,
    chunkOverlap: 120,
    storageLocation: "Hosted backend",
    defaultModels: defaults,
  };
}

export async function listRecentlyViewed(limit = 8): Promise<RecentlyViewed[]> {
  if (USE_MOCK) {
    await delay(60);
    return mockRecentlyViewed.slice(0, limit);
  }
  const rows = await request<any[]>(`/recently-viewed?limit=${limit}`);
  return rows.map((r) => ({
    type: r.type,
    id: r.id,
    title: r.title,
    lastViewedAt: r.last_viewed_at ?? r.lastViewedAt ?? "",
  }));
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
  const row = await request<ApiNotebook>("/notebooks", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return mapNotebook(row);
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
  const row = await request<ApiNotebook>(`/notebooks/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
  return mapNotebook(row);
}

export async function deleteNotebook(id: string): Promise<{ ok: true }> {
  if (USE_MOCK) {
    await delay(140);
    mockStore.removeNotebook(id);
    return { ok: true };
  }
  await request<any>(`/notebooks/${encodeURIComponent(id)}`, { method: "DELETE" });
  return { ok: true };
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
  const body = {
    query: params.query,
    type: params.type,
    limit: params.limit,
    search_sources: params.searchSources,
    search_notes: params.searchNotes,
    minimum_score: params.minimumScore,
    notebook_ids: params.notebookIds ?? [],
  };
  const res = await request<any>("/search", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return {
    results: (res.results ?? []).map((r: any) => ({
      id: r.id ?? r.parent_id ?? "",
      title: r.title ?? "Result",
      parentId: r.parent_id,
      finalScore: r.final_score ?? r.similarity ?? r.relevance ?? 0,
      matches: r.matches ?? (r.content ? [String(r.content).slice(0, 160)] : undefined),
      similarity: r.similarity,
      created: r.created,
      updated: r.updated,
    })),
    totalCount: res.total_count ?? res.totalCount ?? (res.results?.length ?? 0),
    searchType: res.search_type ?? res.searchType ?? params.type,
  };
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
      strategy_model: models.strategy,
      answer_model: models.answer,
      final_answer_model: models.finalAnswer,
      ...(options.notebookIds?.length
        ? { notebook_ids: options.notebookIds }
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
    "Every sentence in the answer keeps a reference back to the passage it was drawn from, so a claim can be opened and read in place.",
    "Sources are chunked and indexed per notebook, and any source can be toggled in or out of the retrieval context.",
  ];
  for (const content of answers) {
    await delay(360);
    if (signal?.aborted) return;
    yield { type: "answer", content };
  }

  await delay(400);
  if (signal?.aborted) return;

  const finalAnswer =
    `Answers are composed from the passages retrieved for the question, and each ` +
    `sentence keeps a reference back to the chunk it came from [1]. A citation opens ` +
    `the surrounding text in place, so the passage can be read and checked without ` +
    `leaving the answer [1].\n\n` +
    `Sources are chunked and indexed per notebook, and any source can be toggled in ` +
    `or out of the retrieval context [2].\n\n` +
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
