import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CitationChip } from "./CitationChip";
import { mockAnswer } from "@/lib/mock/data";
import { useWorkspaceStore } from "@/lib/stores/workspace-store";

describe("CitationChip", () => {
  it("renders the marker number", () => {
    render(<CitationChip citation={mockAnswer.citations[0]} />);
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("focuses the cited source/chunk on click", () => {
    const citation = mockAnswer.citations[0];
    render(<CitationChip citation={citation} />);
    fireEvent.click(screen.getByText("1"));

    const state = useWorkspaceStore.getState();
    expect(state.activeSourceId).toBe(citation.sourceId);
    expect(state.activeChunkId).toBe(citation.chunkId);
  });

  it("exposes an accessible label", () => {
    render(<CitationChip citation={mockAnswer.citations[1]} />);
    expect(
      screen.getByRole("button", { name: /Citation 2:/ })
    ).toBeInTheDocument();
  });
});
