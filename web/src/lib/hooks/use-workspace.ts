"use client";

import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api/endpoints";

export const QUERY_KEYS = {
  notebooks: ["notebooks"] as const,
  notebook: (id: string) => ["notebook", id] as const,
  sources: (id: string) => ["sources", id] as const,
  chunks: (id: string) => ["chunks", id] as const,
  outputs: (id: string) => ["outputs", id] as const,
  notes: (id: string) => ["notes", id] as const,
  models: ["models"] as const,
  settings: ["settings"] as const,
};

export function useNotebooks() {
  return useQuery({ queryKey: QUERY_KEYS.notebooks, queryFn: api.listNotebooks });
}

export function useNotebook(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.notebook(id),
    queryFn: () => api.getNotebook(id),
  });
}

export function useSources(notebookId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.sources(notebookId),
    queryFn: () => api.listSources(notebookId),
  });
}

export function useChunks(sourceId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.chunks(sourceId ?? "none"),
    queryFn: () => api.getChunks(sourceId!),
    enabled: !!sourceId,
  });
}

export function useOutputs(notebookId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.outputs(notebookId),
    queryFn: () => api.listOutputs(notebookId),
  });
}

export function useNotes(notebookId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.notes(notebookId),
    queryFn: () => api.listNotes(notebookId),
  });
}

export function useModels() {
  return useQuery({ queryKey: QUERY_KEYS.models, queryFn: api.listModels });
}

export function useSettings() {
  return useQuery({ queryKey: QUERY_KEYS.settings, queryFn: api.getSettings });
}
