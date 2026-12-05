import {
  mockNotebooks,
  mockNotes,
  mockSources,
  mockTransformations,
} from "./data";
import type { Notebook, Note, Source, Transformation } from "@/lib/types";

/**
 * Session-scoped mutable copy of the mock fixtures.
 *
 * The read-only fixtures in `data.ts` are fine for static views, but the
 * library UI (create / rename / archive / delete) needs writes to survive
 * navigation. This keeps one in-memory copy per session — no storage, no
 * network. The real backend replaces it wholesale when USE_MOCK is false.
 */
const state: {
  notebooks: Notebook[];
  sources: Source[];
  notes: Note[];
  transformations: Transformation[];
} = {
  notebooks: structuredClone(mockNotebooks),
  sources: structuredClone(mockSources),
  notes: structuredClone(mockNotes),
  transformations: structuredClone(mockTransformations),
};

export const mockStore = {
  notebooks: () => state.notebooks,
  sources: () => state.sources,
  notes: () => state.notes,
  transformations: () => state.transformations,

  addNotebook(notebook: Notebook) {
    state.notebooks = [notebook, ...state.notebooks];
  },

  updateNotebook(id: string, patch: Partial<Notebook>) {
    state.notebooks = state.notebooks.map((n) =>
      n.id === id ? { ...n, ...patch, updated: new Date().toISOString() } : n
    );
  },

  removeNotebook(id: string) {
    state.notebooks = state.notebooks.filter((n) => n.id !== id);
    state.notes = state.notes.filter((n) => n.notebookId !== id);
  },

  addTransformation(transformation: Transformation) {
    state.transformations = [transformation, ...state.transformations];
  },

  updateTransformation(id: string, patch: Partial<Transformation>) {
    state.transformations = state.transformations.map((t) =>
      t.id === id ? { ...t, ...patch, updated: new Date().toISOString() } : t
    );
  },

  removeTransformation(id: string) {
    state.transformations = state.transformations.filter((t) => t.id !== id);
  },
};

let seq = 0;
export function nextMockId(prefix: string): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}
