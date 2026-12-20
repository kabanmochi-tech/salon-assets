// One POST with a timeout, repeated with backoff on failures that can pass:
// network errors, timeouts, 408, 425, 429 and 5xx. Other 4xx answers are final.

export type PostResult = {
  ok: boolean;
  attempts: number;
  /** HTTP status of the last attempt, or null when it never got an answer. */
  status: number | null;
  /** Short machine-readable reason. Never contains the URL, headers or body. */
  error: string | null;
};

export const RETRY = {
  timeoutMs: 5000,
  /** Waits before the 2nd, 3rd, ... attempt. Length + 1 is the number of attempts. */
  delaysMs: [600, 1800],
};

function retryable(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

export async function postWithRetry(
  url: string,
  buildInit: (attempt: number) => { headers: Record<string, string>; body: string },
  options: { timeoutMs?: number; delaysMs?: number[] } = {},
): Promise<PostResult> {
  const timeoutMs = options.timeoutMs ?? RETRY.timeoutMs;
  const delays = options.delaysMs ?? RETRY.delaysMs;
  const max = delays.length + 1;
  let status: number | null = null;
  let error: string | null = null;
  for (let attempt = 1; attempt <= max; attempt += 1) {
    if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, delays[attempt - 2] ?? 0));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const init = buildInit(attempt);
      const response = await fetch(url, {
        method: "POST",
        headers: init.headers,
        body: init.body,
        signal: controller.signal,
        redirect: "manual",
      });
      status = response.status;
      // Drain so the socket is released; the body is never needed.
      await response.arrayBuffer().catch(() => undefined);
      if ((status >= 300 && status < 400) || response.type === "opaqueredirect") {
        return { ok: false, attempts: attempt, status, error: "redirect_refused" };
      }
      if (response.ok) return { ok: true, attempts: attempt, status, error: null };
      error = `http_${response.status}`;
      if (!retryable(response.status)) return { ok: false, attempts: attempt, status, error };
    } catch (caught) {
      status = null;
      const name = caught instanceof Error ? caught.name : "Error";
      error = name === "TimeoutError" || name === "AbortError" ? "timeout" : `network_${name}`.slice(0, 60);
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, attempts: max, status, error };
}
