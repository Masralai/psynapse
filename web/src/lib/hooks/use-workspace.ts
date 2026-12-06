"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api/endpoints";
import type {
  CreateNotebookInput,
  SearchRequest,
  TransformationInput,
  UpdateNotebookInput,
} from "@/lib/types";

export const QUERY_KEYS = {
  notebooks: ["notebooks"] as const,
  notebooksFiltered: (archived?: boolean) =>
    ["notebooks", { archived }] as const,
  notebook: (id: string) => ["notebook", id] as const,
  sources: (id: string) => ["sources", id] as const,
  allSources: ["sources"] as const,
  chunks: (id: string) => ["chunks", id] as const,
  outputs: (id: string) => ["outputs", id] as const,
  notes: (id: string) => ["notes", id] as const,
  models: ["models"] as const,
  settings: ["settings"] as const,
  recentlyViewed: ["recently-viewed"] as const,
  transformations: ["transformations"] as const,
};

export function useNotebooks(archived?: boolean) {
  return useQuery({
    queryKey: QUERY_KEYS.notebooksFiltered(archived),
    queryFn: () => api.listNotebooks(archived),
  });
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

export function useAllSources() {
  return useQuery({
    queryKey: QUERY_KEYS.allSources,
    queryFn: () => api.listAllSources(),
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
  return useQuery({ queryKey: QUERY_KEYS.models, queryFn: () => api.listModels() });
}

export function useSettings() {
  return useQuery({ queryKey: QUERY_KEYS.settings, queryFn: api.getSettings });
}

export function useRecentlyViewed(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.recentlyViewed,
    queryFn: () => api.listRecentlyViewed(limit),
  });
}

export function useTransformations() {
  return useQuery({
    queryKey: QUERY_KEYS.transformations,
    queryFn: api.listTransformations,
  });
}

/* ------------------------------------------------------------------ */
/*  Mutations                                                         */
/* ------------------------------------------------------------------ */

export function useCreateNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateNotebookInput) => api.createNotebook(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.notebooks });
    },
  });
}

export function useUpdateNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: UpdateNotebookInput }) =>
      api.updateNotebook(id, patch),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.notebooks });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.notebook(id) });
    },
  });
}

export function useDeleteNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteNotebook(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.notebooks });
    },
  });
}

export function useCreateTransformation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TransformationInput) => api.createTransformation(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.transformations });
    },
  });
}

export function useUpdateTransformation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<TransformationInput>;
    }) => api.updateTransformation(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.transformations });
    },
  });
}

export function useDeleteTransformation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteTransformation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.transformations });
    },
  });
}

export function useSearch() {
  return useMutation({
    mutationFn: (params: SearchRequest) => api.search(params),
  });
}

export function useRunTransformation() {
  return useMutation({
    mutationFn: ({
      id,
      inputText,
    }: {
      id: string;
      inputText: string;
    }) => api.runTransformation(id, inputText),
  });
}

export function useToggleSourceContext(notebookId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ sourceId, inContext }: { sourceId: string; inContext: boolean }) => {
      return { sourceId, inContext };
    },
    onMutate: async ({ sourceId, inContext }) => {
      const key = QUERY_KEYS.sources(notebookId);
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<any[]>(key);
      qc.setQueryData<any[]>(key, (old = []) =>
        old.map((s) => (s.id === sourceId ? { ...s, inContext } : s))
      );
      return { previous, key };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(ctx.key, ctx.previous);
    },
  });
}
