import { describe, it, expect } from "vitest";
import { streamChunks, streamSSE } from "./sse";

async function collect<T>(gen: AsyncGenerator<T>) {
  const out: T[] = [];
  for await (const v of gen) out.push(v);
  return out;
}

/** Build a Response-like object whose body streams the given chunks. */
function mockResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(encoder.encode(c));
      controller.close();
    },
  });
  return { body: stream } as unknown as Response;
}

describe("streamSSE", () => {
  it("parses complete data events", async () => {
    const res = mockResponse([
      'data: {"type":"ai_message","content":"hi"}\n\n',
      'data: {"type":"complete"}\n\n',
    ]);
    const events = await collect(streamSSE<{ type: string; content?: string }>(res));
    expect(events).toEqual([
      { type: "ai_message", content: "hi" },
      { type: "complete" },
    ]);
  });

  it("reassembles events split across network chunks", async () => {
    // One event split mid-JSON across two reads — the buffer must hold it.
    const res = mockResponse(['data: {"type":"ai_mes', 'sage","content":"ok"}\n\n']);
    const events = await collect(streamSSE<{ type: string; content?: string }>(res));
    expect(events).toEqual([{ type: "ai_message", content: "ok" }]);
  });

  it("skips incomplete/non-JSON data lines without throwing", async () => {
    const res = mockResponse(["data: not-json\n\n", 'data: {"type":"complete"}\n\n']);
    const events = await collect(streamSSE<{ type: string }>(res));
    expect(events).toEqual([{ type: "complete" }]);
  });

  it("ignores [DONE] and empty payloads", async () => {
    const res = mockResponse(["data: [DONE]\n\n", "data:\n\n"]);
    const events = await collect(streamSSE(res));
    expect(events).toEqual([]);
  });
});

describe("streamChunks", () => {
  it("splits text into chunks that rejoin to the original", async () => {
    const text = "the quick brown fox jumps over the lazy dog";
    const chunks = await collect(streamChunks(text, { chunkSize: 10, delayMs: 0 }));
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join("")).toBe(text);
  });
});
