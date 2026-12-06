import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PaneKey = "sources" | "chat" | "studio";
export type RightPanelTab = "evidence" | "studio" | "notes";

interface WorkspaceState {
  activeSourceId: string | null;
  activeChunkId: string | null;
  highlightNonce: number;
  activeCitationMarker: number | null;
  rightTab: RightPanelTab;

  leftCollapsed: boolean;
  rightCollapsed: boolean;
  leftWidth: number;
  rightWidth: number;

  setActiveSource: (id: string | null) => void;
  focusCitation: (sourceId: string, chunkId: string, marker?: number) => void;
  clearHighlight: () => void;
  setRightTab: (tab: RightPanelTab) => void;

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
      activeCitationMarker: null,
      rightTab: "evidence",

      leftCollapsed: false,
      rightCollapsed: false,
      leftWidth: 280,
      rightWidth: 340,

      setActiveSource: (id) =>
        set((s) => ({
          activeSourceId: id,
          activeChunkId: null,
          activeCitationMarker: null,
          rightTab: "evidence",
          rightCollapsed: id ? false : s.rightCollapsed,
        })),

      focusCitation: (sourceId, chunkId, marker) =>
        set((s) => ({
          activeSourceId: sourceId,
          activeChunkId: chunkId,
          activeCitationMarker: marker ?? s.activeCitationMarker,
          highlightNonce: s.highlightNonce + 1,
          rightTab: "evidence",
          rightCollapsed: false,
        })),

      clearHighlight: () => set({ activeChunkId: null, activeCitationMarker: null }),
      setRightTab: (tab) => set({ rightTab: tab, rightCollapsed: false }),
      toggleLeft: () => set((s) => ({ leftCollapsed: !s.leftCollapsed })),
      toggleRight: () => set((s) => ({ rightCollapsed: !s.rightCollapsed })),
      setLeftWidth: (px) => set({ leftWidth: Math.min(480, Math.max(220, px)) }),
      setRightWidth: (px) => set({ rightWidth: Math.min(520, Math.max(280, px)) }),
    }),
    {
      name: "psynapse-workspace",
      partialize: (s) => ({
        leftCollapsed: s.leftCollapsed,
        rightCollapsed: s.rightCollapsed,
        leftWidth: s.leftWidth,
        rightWidth: s.rightWidth,
        rightTab: s.rightTab,
      }),
    }
  )
);
