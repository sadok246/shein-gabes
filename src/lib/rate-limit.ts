type Entry = { count: number; resetAt: number };

const buckets = new Map<string, Entry>();
let lastPrune = Date.now();

function prune(now: number) {
  if (now - lastPrune < 60_000) return;
  lastPrune = now;
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

/**
 * Fixed-window rate limiter kept in process memory.
 * Suitable for a single-instance deployment (see docs/SECURITY.md); use Redis
 * for horizontally scaled deployments.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  prune(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const entry = { count: 1, resetAt: now + windowMs };
    buckets.set(key, entry);
    return { success: true, remaining: limit - 1, resetAt: entry.resetAt };
  }
  existing.count += 1;
  const success = existing.count <= limit;
  return { success, remaining: Math.max(0, limit - existing.count), resetAt: existing.resetAt };
}

export function resetRateLimit(key: string) {
  buckets.delete(key);
}

export function clientKey(prefix: string, identifier: string | null | undefined): string {
  return `${prefix}:${(identifier ?? "unknown").toLowerCase()}`;
}
