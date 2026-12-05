import { describe, it, expect } from "vitest";
import {
  createNotebook,
  deleteNotebook,
  listNotebooks,
  search,
  updateNotebook,
} from "./endpoints";

describe("mock notebook library", () => {
  it("creates, archives and deletes a notebook", async () => {
    const before = await listNotebooks(false);
    const notebook = await createNotebook({
      name: "Ephemeral test notebook",
      description: "created by a test",
    });

    const afterCreate = await listNotebooks(false);
    expect(afterCreate).toHaveLength(before.length + 1);
    expect(afterCreate.some((n) => n.id === notebook.id)).toBe(true);

    const archived = await updateNotebook(notebook.id, { archived: true });
    expect(archived.archived).toBe(true);

    await deleteNotebook(notebook.id);
    const afterDelete = await listNotebooks(false);
    expect(afterDelete.some((n) => n.id === notebook.id)).toBe(false);
  });
});

describe("mock search", () => {
  it("finds sources by term and applies notebook scope", async () => {
    const all = await search({
      query: "gartner",
      type: "text",
      limit: 10,
      searchSources: true,
      searchNotes: false,
      minimumScore: 0.2,
    });
    expect(
      all.results.some((r) => r.title.toLowerCase().includes("gartner"))
    ).toBe(true);

    const scoped = await search({
      query: "gartner",
      type: "text",
      limit: 10,
      searchSources: true,
      searchNotes: false,
      minimumScore: 0.2,
      notebookIds: ["neuro"],
    });
    expect(scoped.results).toHaveLength(0);
  });
});
