/** What the server said when it refused, or what went wrong on the way to it. */
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number | null = null,
    readonly code: string | null = null,
    readonly details: { fields?: Record<string, string[]>; existingReference?: string } = {},
  ) {
    super(message);
    this.name = "RequestError";
  }
}

export async function apiFetch<Result>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method,
      signal: options.signal,
      headers: options.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new RequestError("The server could not be reached. Check your connection and try again.");
  }
  if (response.status === 204) return undefined as Result;

  // A host or proxy in front of the app can answer with something that is not JSON.
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    throw new RequestError(
      body?.error?.message ?? `The server answered with an unexpected error (${response.status}).`,
      response.status,
      body?.error?.code,
      body?.error?.details,
    );
  }
  return body;
}

export function requestPath(reference: string, action = "") {
  return `/api/requests/${encodeURIComponent(reference)}${action}`;
}
