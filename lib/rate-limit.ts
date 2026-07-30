/**
 * Fixed-window per-client rate limiting for /api/analyze.
 *
 * The route proxies a metered Google API key, so an unthrottled endpoint is an
 * open invitation to drain the daily quota. Process-local like the report
 * cache — good enough to stop casual abuse, not a substitute for a real
 * distributed limiter if this ever runs on many instances.
 */

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 12;

interface Window {
  count: number;
  resetAt: number;
}

const globalForLimiter = globalThis as typeof globalThis & {
  __psiRateLimiter?: Map<string, Window>;
};

const windows: Map<string, Window> = (globalForLimiter.__psiRateLimiter ??=
  new Map());

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  /** Seconds until the current window resets. */
  retryAfter: number;
}

export function checkRateLimit(clientId: string): RateLimitResult {
  const now = Date.now();
  const existing = windows.get(clientId);

  if (!existing || existing.resetAt <= now) {
    windows.set(clientId, { count: 1, resetAt: now + WINDOW_MS });
    pruneExpired(now);
    return {
      allowed: true,
      remaining: MAX_REQUESTS_PER_WINDOW - 1,
      retryAfter: Math.ceil(WINDOW_MS / 1000),
    };
  }

  existing.count += 1;
  const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed: existing.count <= MAX_REQUESTS_PER_WINDOW,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - existing.count),
    retryAfter,
  };
}

/** Best-effort client identity from proxy headers, falling back to a shared bucket. */
export function clientIdFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "anonymous";
}

function pruneExpired(now: number): void {
  if (windows.size < 512) return;
  for (const [key, window] of windows) {
    if (window.resetAt <= now) windows.delete(key);
  }
}
