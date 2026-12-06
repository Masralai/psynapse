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
  useToggleSourceContext,
} from "@/lib/hooks/use-workspace";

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
  const toggleContext = useToggleSourceContext(id);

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

  const inContextCount = sources.filter((s) => s.inContext && s.status === "indexed").length;
  const totalSources = sources.length;

  return (
    <div className="flex h-full flex-col bg-[#040506]">
      <AppTopBar
        notebookName={notebook?.name}
        inContextCount={inContextCount}
        totalSources={totalSources}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        {!leftCollapsed && (
          <>
            <div
              className="hidden shrink-0 border-r border-hairline md:block"
              style={{ width: leftWidth }}
            >
              {isLoading ? (
                <div className="grid h-full place-items-center">
                  <span className="font-mono text-[11px] text-fg-tertiary">Loading…</span>
                </div>
              ) : (
                <SourcesPane
                  sources={sources}
                  onClose={toggleLeft}
                  onToggleContext={(sourceId, inContext) =>
                    toggleContext.mutate({ sourceId, inContext })
                  }
                />
              )}
            </div>
            <ResizeHandle side="left" />
          </>
        )}

        <div className="flex min-w-0 min-h-0 flex-1 flex-col">
          <ChatPanel
            notebookId={id}
            notebookName={notebook?.name}
            inContextCount={inContextCount}
            onOpenPalette={() => setPaletteOpen(true)}
          />
        </div>

        {!rightCollapsed && (
          <>
            <ResizeHandle side="right" />
            <div
              className="hidden min-h-0 shrink-0 border-l border-hairline lg:block"
              style={{ width: rightWidth }}
            >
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
        model={settings?.chatModel ?? "No default model"}
        chunkCount={inContextCount}
        chunkLabel="in context"
        indexStatus={
          sources.some((s) => s.status === "processing")
            ? "processing"
            : sources.some((s) => s.status === "failed")
              ? "failed"
              : "indexed"
        }
      />

      <AppCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
