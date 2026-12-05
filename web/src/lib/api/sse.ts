/**
 * Parse an SSE stream from a fetch Response body, yielding decoded JSON
 * payloads per `data:` line.
 *
 * IMPORTANT: incomplete lines stay in the buffer between reads — a single
 * `data:` event can be split across network chunks. Incomplete JSON is
 * silently skipped rather than thrown. Do not "simplify" the buffer handling.
 */
export async function* streamSSE<T = unknown>(
  response: Response
): AsyncGenerator<T, void, unknown> {
  if (!response.body) return;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // Events are separated by a blank line.
      let boundary: number;
      while ((boundary = buffer.indexOf("\n\n")) !== -1) {
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        for (const line of rawEvent.split("\n")) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            yield JSON.parse(payload) as T;
          } catch {
            // Incomplete / non-JSON data line — skip, keep parsing.
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Simulate a token stream locally (used by the mock adapter). */
export async function* streamChunks(
  text: string,
  { chunkSize = 24, delayMs = 18 }: { chunkSize?: number; delayMs?: number } = {}
): AsyncGenerator<string, void, unknown> {
  const words = text.match(/\S+\s*/g) ?? [];
  let i = 0;
  while (i < words.length) {
    let chunk = "";
    while (i < words.length && chunk.length < chunkSize) {
      chunk += words[i++];
    }
    await new Promise((r) => setTimeout(r, delayMs));
    yield chunk;
  }
}
