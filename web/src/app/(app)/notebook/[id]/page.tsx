"use client";

import { use, useMemo, useState } from "react";
import { AppTopBar } from "@/components/app/AppTopBar";
import { SourcesPane } from "@/components/app/SourcesPane";
import { SourceViewer } from "@/components/app/SourceViewer";
import { ChatPanel } from "@/components/app/ChatPanel";
import { StudioPane } from "@/components/app/StudioPane";
import { StatusBar } from "@/components/app/StatusBar";
import { ResizeHandle } from "@/components/app/ResizeHandle";
import { AppCommandPalette } from "@/components/app/AppCommandPalette";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";
import {
  useNotebook,
  useNotes,
  useOutputs,
  useSettings,
  useSources,
} from "@/lib/hooks/use-workspace";
import { Loader2 } from "lucide-react";

export default function NotebookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const { data: notebook } = useNotebook(id);
  const { data: sources = [], isLoading } = useSources(id);
  const { data: outputs = [] } = useOutputs(id);
  const { data: notes = [] } = useNotes(id);
  const { data: settings } = useSettings();

  const {
    activeSourceId,
    leftCollapsed,
    rightCollapsed,
    leftWidth,
    rightWidth,
    toggleLeft,
  } = useWorkspaceStore();

  const activeSource = useMemo(
    () => sources.find((s) => s.id === activeSourceId) ?? null,
    [sources, activeSourceId]
  );

  const chunkCount = useMemo(
    () =>
      sources.reduce(
        (acc, s) => acc + (s.meta.pages ?? s.meta.words ?? s.meta.durationSec ?? 0),
        0
      ),
    [sources]
  );

  return (
    <div className="flex h-full flex-col">
      <AppTopBar
        notebookName={notebook?.name}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        {!leftCollapsed && (
          <>
            <div
              className="hidden shrink-0 md:block"
              style={{ width: leftWidth }}
            >
              {isLoading ? (
                <div className="grid h-full place-items-center">
                  <Loader2 className="size-4 animate-spin text-fg-tertiary" />
                </div>
              ) : (
                <SourcesPane sources={sources} onClose={toggleLeft} />
              )}
            </div>
            <ResizeHandle side="left" />
          </>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <ChatPanel notebookId={id} />
        </div>

        {!rightCollapsed && (
          <>
            <ResizeHandle side="right" />
            <div className="hidden shrink-0 lg:block" style={{ width: rightWidth }}>
              {activeSource ? (
                <SourceViewer source={activeSource} />
              ) : (
                <StudioPane outputs={outputs} notes={notes} />
              )}
            </div>
          </>
        )}
      </div>

      <StatusBar
        model={settings?.chatModel ?? "gpt-4o"}
        chunkCount={chunkCount}
        indexStatus="indexed"
      />

      <AppCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
