/**
 * Domain types for PSYNAPSE. These mirror the shape the Rust API
 * (apps/api/src/routes/*) returns, so the mock adapter and the real backend
 * are interchangeable.
 */

export type SourceType = "pdf" | "web" | "youtube" | "audio" | "note";

export type SourceStatus = "indexed" | "processing" | "queued" | "failed";

export interface Notebook {
  id: string;
  name: string;
  description: string;
  archived: boolean;
  created: string;
  updated: string;
  sourceCount: number;
  noteCount: number;
}

export interface Source {
  id: string;
  notebookId: string;
  type: SourceType;
  title: string;
  /** Where it came from — URL, filename, or provider. */
  origin?: string;
  status: SourceStatus;
  /** Pages / duration / word count, rendered in mono. */
  meta: SourceMeta;
  /** Included in the retrieval context by default. */
  inContext: boolean;
  addedAt: string;
  /** 0..100 while processing. */
  progress?: number;
}

export interface SourceMeta {
  pages?: number;
  sizeKb?: number;
  durationSec?: number;
  words?: number;
}

export interface Chunk {
  id: string;
  sourceId: string;
  /** Human-friendly ref shown in mono, e.g. "p.42 · c#3". */
  ref: string;
  page?: number;
  text: string;
}

export interface Citation {
  /** 1-based marker shown in the chip, e.g. [1]. */
  marker: number;
  sourceId: string;
  chunkId: string;
  page?: number;
  /** Short label for the chip popover, e.g. "Annual report · p.42". */
  label: string;
  /** The quoted passage. */
  excerpt: string;
}

export interface ToolStep {
  id: string;
  label: string;
  status: "running" | "done";
  /** e.g. "12 sources", "5 passages". */
  badge?: string;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  citations?: Citation[];
  toolSteps?: ToolStep[];
  /** True while tokens are still streaming. */
  streaming?: boolean;
  timestamp?: string;
}

export type OutputKind = "summary" | "study" | "faq" | "timeline" | "audio";

export interface Output {
  id: string;
  notebookId: string;
  kind: OutputKind;
  title: string;
  /** Short preview line. */
  preview: string;
  updatedAt: string;
  /** For audio overviews. */
  durationSec?: number;
}

export interface Note {
  id: string;
  notebookId: string;
  title: string;
  done: boolean;
  updatedAt: string;
}

export interface Model {
  id: string;
  provider: string;
  label: string;
  contextWindow?: number;
}

export interface Settings {
  provider: string;
  chatModel: string;
  embeddingModel: string;
  apiKey: string;
  chunkSize: number;
  chunkOverlap: number;
  storageLocation: string;
}

/* ------------------------------------------------------------------ */
/*  Library — create / update / delete payloads                        */
/* ------------------------------------------------------------------ */

export interface CreateNotebookInput {
  name: string;
  description?: string;
}

export interface UpdateNotebookInput {
  name?: string;
  description?: string;
  archived?: boolean;
}

export interface NotebookDeletePreview {
  notebookId: string;
  notebookName: string;
  noteCount: number;
  exclusiveSourceCount: number;
  sharedSourceCount: number;
}

export interface RecentlyViewed {
  type: "notebook" | "source";
  id: string;
  title: string;
  lastViewedAt: string;
}

/* ------------------------------------------------------------------ */
/*  Search                                                            */
/* ------------------------------------------------------------------ */

export type SearchMode = "text" | "vector";

export interface SearchRequest {
  query: string;
  type: SearchMode;
  limit: number;
  searchSources: boolean;
  searchNotes: boolean;
  minimumScore: number;
  /** Restrict to these notebooks; empty/omitted searches everything. */
  notebookIds?: string[];
}

export interface SearchResult {
  id: string;
  title: string;
  parentId?: string;
  /** Blended relevance 0..1, shown in mono. */
  finalScore: number;
  matches?: string[];
  similarity?: number;
  created?: string;
  updated?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  totalCount: number;
  searchType: SearchMode;
}

/* ------------------------------------------------------------------ */
/*  Ask — streaming, multi-model grounded answers                      */
/* ------------------------------------------------------------------ */

export interface AskModels {
  strategy: string;
  answer: string;
  finalAnswer: string;
}

export interface StrategyData {
  reasoning: string;
  searches: { term: string; instructions: string }[];
}

export interface AskStreamEvent {
  type: "strategy" | "answer" | "final_answer" | "complete" | "error";
  reasoning?: string;
  searches?: { term: string; instructions: string }[];
  content?: string;
  finalAnswer?: string;
  message?: string;
}

/* ------------------------------------------------------------------ */
/*  Transformations — reusable prompts over a source                   */
/* ------------------------------------------------------------------ */

export interface Transformation {
  id: string;
  name: string;
  title: string;
  description: string;
  prompt: string;
  applyDefault: boolean;
  modelId: string | null;
  created: string;
  updated: string;
}

export interface TransformationInput {
  name: string;
  title: string;
  description: string;
  prompt: string;
  applyDefault?: boolean;
  modelId?: string | null;
}

export interface TransformationRunResult {
  output: string;
  transformationId: string;
  modelId: string | null;
}
