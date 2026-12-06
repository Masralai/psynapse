/**
 * Thin fetch wrapper. The app talks to the Next.js `/api/*` rewrite, which
 * proxies to the FastAPI backend at localhost:5055 in development/self-host.
 * Real backend mode is the default for the hosted web experience; set
 * NEXT_PUBLIC_PSYNAPSE_MOCK=true only for local UI-only mock demos.
 */

export const USE_MOCK = process.env.NEXT_PUBLIC_PSYNAPSE_MOCK === "true";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const BASE = API_BASE ? `${API_BASE}/api` : "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = (await res.json()) as { message?: string; error?: string };
      message = body.message ?? body.error ?? message;
    } catch {
      // non-JSON error body
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Returns the raw Response for streaming endpoints (SSE). */
export async function requestStream(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new ApiError(res.statusText, res.status);
  }
  return res;
}
