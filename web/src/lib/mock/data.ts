import type {
  Chunk,
  Citation,
  ChatMessage,
  Model,
  Notebook,
  Note,
  Output,
  RecentlyViewed,
  Settings,
  Source,
  Transformation,
} from "@/lib/types";

export const mockNotebooks: Notebook[] = [
  {
    id: "demo",
    name: "Q3 Strategy Review",
    description: "Board prep — market, product and financial research.",
    archived: false,
    created: "2026-10-02T09:12:00Z",
    updated: "2026-11-28T16:40:00Z",
    sourceCount: 9,
    noteCount: 4,
  },
  {
    id: "neuro",
    name: "Neuroscience Reading",
    description: "Papers on memory consolidation and sleep.",
    archived: false,
    created: "2026-09-18T08:00:00Z",
    updated: "2026-11-21T11:05:00Z",
    sourceCount: 14,
    noteCount: 7,
  },
  {
    id: "mp",
    name: "Market Pulse",
    description: "Competitor launches and funding rounds.",
    archived: false,
    created: "2026-08-30T13:30:00Z",
    updated: "2026-11-15T09:20:00Z",
    sourceCount: 21,
    noteCount: 2,
  },
];

export const mockSources: Source[] = [
  {
    id: "s-1",
    notebookId: "demo",
    type: "pdf",
    title: "Annual Report 2025",
    origin: "annual-report-2025.pdf",
    status: "indexed",
    meta: { pages: 84, sizeKb: 4210 },
    inContext: true,
    addedAt: "2026-10-04T10:00:00Z",
  },
  {
    id: "s-2",
    notebookId: "demo",
    type: "web",
    title: "Gartner: RAG adoption outlook",
    origin: "gartner.com/rag-2026",
    status: "indexed",
    meta: { words: 3200 },
    inContext: true,
    addedAt: "2026-10-06T14:22:00Z",
  },
  {
    id: "s-3",
    notebookId: "demo",
    type: "youtube",
    title: "Keynote: Building trustworthy AI",
    origin: "youtube.com/watch?v=9x2",
    status: "indexed",
    meta: { durationSec: 2730 },
    inContext: true,
    addedAt: "2026-10-09T09:41:00Z",
  },
  {
    id: "s-4",
    notebookId: "demo",
    type: "audio",
    title: "Analyst call — Q3 earnings",
    origin: "earnings-q3.m4a",
    status: "indexed",
    meta: { durationSec: 3311, sizeKb: 18740 },
    inContext: false,
    addedAt: "2026-10-11T17:15:00Z",
  },
  {
    id: "s-5",
    notebookId: "demo",
    type: "pdf",
    title: "Competitor teardown — Atlas",
    origin: "atlas-teardown.pdf",
    status: "processing",
    meta: { pages: 36, sizeKb: 1990 },
    inContext: false,
    addedAt: "2026-11-27T08:30:00Z",
    progress: 62,
  },
  {
    id: "s-6",
    notebookId: "demo",
    type: "pdf",
    title: "Pricing benchmark",
    origin: "pricing-benchmark.pdf",
    status: "indexed",
    meta: { pages: 18, sizeKb: 860 },
    inContext: true,
    addedAt: "2026-10-14T12:00:00Z",
  },
  {
    id: "s-7",
    notebookId: "demo",
    type: "web",
    title: "Thread: open-source RAG stacks",
    origin: "news.ycombinator.com/item?id=4021",
    status: "indexed",
    meta: { words: 1450 },
    inContext: false,
    addedAt: "2026-10-19T20:10:00Z",
  },
  {
    id: "s-8",
    notebookId: "demo",
    type: "note",
    title: "My analysis notes",
    status: "indexed",
    meta: { words: 640 },
    inContext: true,
    addedAt: "2026-10-20T09:00:00Z",
  },
  {
    id: "s-9",
    notebookId: "demo",
    type: "youtube",
    title: "Panel: evaluations that matter",
    origin: "youtube.com/watch?v=3kf",
    status: "queued",
    meta: { durationSec: 1980 },
    inContext: false,
    addedAt: "2026-11-28T15:00:00Z",
  },
];

export const mockChunks: Chunk[] = [
  {
    id: "c-1",
    sourceId: "s-1",
    ref: "p.14 · c#2",
    page: 14,
    text: "Retrieval-augmented generation reduced hallucination rates by 38% year over year, with citation coverage reaching 94% on internal evaluations. Customers cited verifiability as the primary reason for adoption.",
  },
  {
    id: "c-2",
    sourceId: "s-1",
    ref: "p.42 · c#1",
    page: 42,
    text: "Gross margin expanded to 71%, driven by inference cost optimization and a shift toward smaller, task-specific models for routine query paths.",
  },
  {
    id: "c-3",
    sourceId: "s-2",
    ref: "§2.1 · c#4",
    text: "By 2027, Gartner expects 60% of enterprise knowledge workflows to include grounded, citation-backed generation, up from 12% today. Trust and auditability lead the buying criteria.",
  },
  {
    id: "c-4",
    sourceId: "s-3",
    ref: "12:40 · c#1",
    text: "Trust is not a feature you bolt on at the end. It is a property of the whole system: the data, the retrieval, the answer, and how the user can check every step.",
  },
  {
    id: "c-5",
    sourceId: "s-6",
    ref: "p.7 · c#3",
    page: 7,
    text: "Self-hosted deployments appeal to regulated buyers. Pricing around infrastructure, not seats, removes adoption friction and aligns cost with value.",
  },
  {
    id: "c-6",
    sourceId: "s-8",
    ref: "note · c#1",
    text: "Open question: can we make the citation layer feel native rather than bolted on? The winning demos treat evidence as a first-class surface.",
  },
];

export type AnswerFixture = {
  toolSteps: { label: string; badge: string }[];
  content: string;
  citations: Citation[];
};

function cite(marker: number, chunkId: string, sourceId: string, page?: number): Citation {
  const chunk = mockChunks.find((c) => c.id === chunkId)!;
  const source = mockSources.find((s) => s.id === sourceId)!;
  return {
    marker,
    sourceId,
    chunkId,
    page,
    label: page ? `${source.title} · p.${page}` : source.title,
    excerpt: chunk.text,
  };
}

export const mockAnswer: AnswerFixture = {
  toolSteps: [
    { label: "Searching 9 sources", badge: "9" },
    { label: "Reading 5 passages", badge: "5" },
    { label: "Drafting answer", badge: "" },
  ],
  content:
    "Grounded generation is the single biggest driver of trust in these deployments. The annual report attributes a 38% drop in hallucination to retrieval, and notes that citation coverage hit 94% on internal evals [1]. Gartner projects enterprise adoption of citation-backed generation to jump from 12% to 60% by 2027, with auditability as the leading buying criterion [2].\n\nThe keynote makes the design point explicit: trust is a property of the whole pipeline — data, retrieval, answer and verification — not a bolt-on [3]. Self-hosted, infrastructure-priced deployments then remove the adoption friction for regulated buyers [4].",
  citations: [
    cite(1, "c-1", "s-1", 14),
    cite(2, "c-3", "s-2"),
    cite(3, "c-4", "s-3"),
    cite(4, "c-5", "s-6", 7),
  ],
};

export function buildMockConversation(): ChatMessage[] {
  return [
    {
      id: "m-1",
      role: "user",
      content: "What does the evidence say about why teams adopt citation-backed RAG?",
      timestamp: "2026-11-28T16:30:00Z",
    },
    {
      id: "m-2",
      role: "assistant",
      content: mockAnswer.content,
      citations: mockAnswer.citations,
      toolSteps: mockAnswer.toolSteps.map((t, i) => ({
        id: `t-${i}`,
        label: t.label,
        badge: t.badge || undefined,
        status: "done" as const,
      })),
      timestamp: "2026-11-28T16:30:04Z",
    },
  ];
}

export const mockOutputs: Output[] = [
  {
    id: "o-1",
    notebookId: "demo",
    kind: "summary",
    title: "Executive summary",
    preview: "Trust is the throughline — citations, self-hosting and auditability.",
    updatedAt: "2026-11-28T16:05:00Z",
  },
  {
    id: "o-2",
    notebookId: "demo",
    kind: "study",
    title: "Study guide",
    preview: "12 key terms and 5 review questions from the corpus.",
    updatedAt: "2026-11-27T10:20:00Z",
  },
  {
    id: "o-3",
    notebookId: "demo",
    kind: "faq",
    title: "FAQ",
    preview: "Why do teams adopt RAG? What keeps regulated buyers away?",
    updatedAt: "2026-11-26T14:00:00Z",
  },
  {
    id: "o-4",
    notebookId: "demo",
    kind: "timeline",
    title: "Timeline",
    preview: "Market shifts from 2023 to the 2027 projection.",
    updatedAt: "2026-11-25T09:30:00Z",
  },
  {
    id: "o-5",
    notebookId: "demo",
    kind: "audio",
    title: "Audio overview",
    preview: "A 6-minute two-host briefing on the findings.",
    updatedAt: "2026-11-24T18:00:00Z",
    durationSec: 372,
  },
];

export const mockNotes: Note[] = [
  {
    id: "n-1",
    notebookId: "demo",
    title: "Confirm margin figures with finance",
    done: false,
    updatedAt: "2026-11-28T15:00:00Z",
  },
  {
    id: "n-2",
    notebookId: "demo",
    title: "Pull the 2027 adoption chart into board deck",
    done: false,
    updatedAt: "2026-11-28T15:02:00Z",
  },
  {
    id: "n-3",
    notebookId: "demo",
    title: "Draft the trust narrative",
    done: true,
    updatedAt: "2026-11-27T11:11:00Z",
  },
];

export const mockModels: Model[] = [
  { id: "gpt-4o", provider: "OpenAI", label: "GPT-4o", contextWindow: 128000 },
  { id: "claude-sonnet", provider: "Anthropic", label: "Claude Sonnet", contextWindow: 200000 },
  { id: "gemini-pro", provider: "Gemini", label: "Gemini 1.5 Pro", contextWindow: 2000000 },
  { id: "llama-3.1", provider: "Ollama", label: "Llama 3.1 (local)", contextWindow: 128000 },
];

export const mockSettings: Settings = {
  provider: "OpenAI",
  chatModel: "gpt-4o",
  embeddingModel: "text-embedding-3-large",
  apiKey: "",
  chunkSize: 800,
  chunkOverlap: 120,
  storageLocation: "~/.psynapse/data",
};

export const mockRecentlyViewed: RecentlyViewed[] = [
  {
    type: "notebook",
    id: "demo",
    title: "Q3 Strategy Review",
    lastViewedAt: "2026-11-28T16:40:00Z",
  },
  {
    type: "source",
    id: "s-2",
    title: "Gartner: RAG adoption outlook",
    lastViewedAt: "2026-11-28T15:10:00Z",
  },
  {
    type: "notebook",
    id: "neuro",
    title: "Neuroscience Reading",
    lastViewedAt: "2026-11-21T11:05:00Z",
  },
  {
    type: "source",
    id: "s-3",
    title: "Keynote: Building trustworthy AI",
    lastViewedAt: "2026-11-20T09:30:00Z",
  },
];

export const mockTransformations: Transformation[] = [
  {
    id: "t-summary",
    name: "summary",
    title: "Summarise",
    description: "A tight executive summary of the source.",
    prompt:
      "Summarise the key claims, evidence and conclusions in 5 bullet points. Keep every number verbatim.",
    applyDefault: true,
    modelId: null,
    created: "2026-10-01T09:00:00Z",
    updated: "2026-11-02T10:00:00Z",
  },
  {
    id: "t-keypoints",
    name: "key_points",
    title: "Key points",
    description: "Extract the load-bearing facts only.",
    prompt:
      "List the load-bearing facts and figures. For each, note the section it came from.",
    applyDefault: false,
    modelId: "gpt-4o",
    created: "2026-10-03T09:00:00Z",
    updated: "2026-10-28T10:00:00Z",
  },
  {
    id: "t-critique",
    name: "critique",
    title: "Critique",
    description: "Stress-test the argument and surface gaps.",
    prompt:
      "Critique the argument: name its assumptions, the weakest evidence, and what would falsify it.",
    applyDefault: false,
    modelId: null,
    created: "2026-10-05T09:00:00Z",
    updated: "2026-10-26T10:00:00Z",
  },
];

/** Synthetic search corpus shared by the mock search adapter. */
export interface MockSearchDoc {
  id: string;
  title: string;
  kind: "source" | "note";
  body: string;
  notebookId: string;
}

export const mockSearchCorpus: MockSearchDoc[] = [
  ...mockSources.map((s) => ({
    id: s.id,
    title: s.title,
    kind: "source" as const,
    body: s.origin ?? s.title,
    notebookId: s.notebookId,
  })),
  ...mockNotes.map((n) => ({
    id: n.id,
    title: n.title,
    kind: "note" as const,
    body: n.title,
    notebookId: n.notebookId,
  })),
];

/** Per-source chunk index used by the SourceViewer. */
export function chunksForSource(sourceId: string): Chunk[] {
  return mockChunks.filter((c) => c.sourceId === sourceId);
}

