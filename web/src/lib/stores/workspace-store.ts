import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PaneKey = "sources" | "chat" | "studio";

interface WorkspaceState {
  /** Which source is open in the viewer. */
  activeSourceId: string | null;
  /** Chunk to scroll to + highlight (set when a citation is clicked). */
  activeChunkId: string | null;
  /** Increment to re-trigger the highlight animation on the same chunk. */
  highlightNonce: number;

  leftCollapsed: boolean;
  rightCollapsed: boolean;
  leftWidth: number;
  rightWidth: number;

  setActiveSource: (id: string | null) => void;
  focusCitation: (sourceId: string, chunkId: string) => void;
  clearHighlight: () => void;

  toggleLeft: () => void;
  toggleRight: () => void;
  setLeftWidth: (px: number) => void;
  setRightWidth: (px: number) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      activeSourceId: null,
      activeChunkId: null,
      highlightNonce: 0,

      leftCollapsed: false,
      rightCollapsed: false,
      leftWidth: 300,
      rightWidth: 320,

      setActiveSource: (id) =>
        set({ activeSourceId: id, activeChunkId: null }),

      focusCitation: (sourceId, chunkId) =>
        set((s) => ({
          activeSourceId: sourceId,
          activeChunkId: chunkId,
          highlightNonce: s.highlightNonce + 1,
        })),

      clearHighlight: () => set({ activeChunkId: null }),

      toggleLeft: () => set((s) => ({ leftCollapsed: !s.leftCollapsed })),
      toggleRight: () => set((s) => ({ rightCollapsed: !s.rightCollapsed })),
      setLeftWidth: (px) =>
        set({ leftWidth: Math.min(480, Math.max(220, px)) }),
      setRightWidth: (px) =>
        set({ rightWidth: Math.min(480, Math.max(240, px)) }),
    }),
    { name: "psynapse-workspace" }
  )
);
