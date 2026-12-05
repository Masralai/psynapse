"use client";

import { useWorkspaceStore } from "@/lib/stores/workspace-store";

/** Drag-to-resize handle. Width is persisted in the workspace store. */
export function ResizeHandle({ side }: { side: "left" | "right" }) {
  const leftWidth = useWorkspaceStore((s) => s.leftWidth);
  const rightWidth = useWorkspaceStore((s) => s.rightWidth);
  const setLeftWidth = useWorkspaceStore((s) => s.setLeftWidth);
  const setRightWidth = useWorkspaceStore((s) => s.setRightWidth);

  function onPointerDown(e: React.PointerEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const start = side === "left" ? leftWidth : rightWidth;

    const move = (ev: PointerEvent) => {
      const delta = side === "left" ? ev.clientX - startX : startX - ev.clientX;
      if (side === "left") setLeftWidth(start + delta);
      else setRightWidth(start + delta);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
    };
    document.body.style.cursor = "col-resize";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      onPointerDown={onPointerDown}
      className="group relative z-10 w-px shrink-0 cursor-col-resize bg-hairline before:absolute before:inset-y-0 before:-left-1 before:w-2.5 before:content-['']"
    >
      <span className="absolute left-1/2 top-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-hairline-strong opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );
}
