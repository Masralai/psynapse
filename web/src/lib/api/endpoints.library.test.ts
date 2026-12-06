import { beforeAll, describe, expect, it, vi } from "vitest";

let createNotebook: any;
let deleteNotebook: any;
let listNotebooks: any;
let search: any;
let updateNotebook: any;

beforeAll(async () => {
  vi.resetModules();
  process.env.NEXT_PUBLIC_PSYNAPSE_MOCK = "true";
  const mod = await import("./endpoints");
  createNotebook = mod.createNotebook;
  deleteNotebook = mod.deleteNotebook;
  listNotebooks = mod.listNotebooks;
  search = mod.search;
  updateNotebook = mod.updateNotebook;
});

describe("mock notebook library", () => {
  it("creates, archives and deletes a notebook", async () => {
    const before = await listNotebooks(false);
    const notebook = await createNotebook({
      name: "Ephemeral test notebook",
      description: "created by a test",
    });

    const afterCreate = await listNotebooks(false);
    expect(afterCreate).toHaveLength(before.length + 1);
    expect(afterCreate.some((n: any) => n.id === notebook.id)).toBe(true);

    const archived = await updateNotebook(notebook.id, { archived: true });
    expect(archived.archived).toBe(true);

    await deleteNotebook(notebook.id);
    const afterDelete = await listNotebooks(false);
    expect(afterDelete.some((n: any) => n.id === notebook.id)).toBe(false);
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
      all.results.some((r: any) => r.title.toLowerCase().includes("gartner"))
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
