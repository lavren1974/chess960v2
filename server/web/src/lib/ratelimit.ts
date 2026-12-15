// In-memory token bucket rate limiter for Next.js API routes.
// Per-instance only — fine for a single Node.js process. Swap for @upstash/ratelimit
// or similar when running multi-instance / behind a load balancer.

type Bucket = {
  count: number;
  resetAt: number;
};

const store = new Map<string, Bucket>();

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_LIMIT_ANON = 30;
const DEFAULT_LIMIT_AUTH = 120;

let lastSweep = 0;
const SWEEP_INTERVAL_MS = 5 * 60_000;

function sweep(now: number) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }
}

export type RateLimitResult = {
  ok: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
};

export type RateLimitOptions = {
  /** Bucket key. Combine route + ip + user-id for finer-grained control. */
  key: string;
  /** Window length in ms. Default: 60_000 (1 minute). */
  windowMs?: number;
  /** Max requests per window. Default: 30 (anon) or 120 (auth). */
  limit?: number;
  /** Whether the requester is authenticated — adjusts default limit. */
  authed?: boolean;
};

/**
 * Check + consume one slot for the given key. Idempotent within a single call.
 * Returns ok:false when the bucket is exhausted.
 */
export function check(opts: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const windowMs = opts.windowMs ?? DEFAULT_WINDOW_MS;
  const limit = opts.limit ?? (opts.authed ? DEFAULT_LIMIT_AUTH : DEFAULT_LIMIT_ANON);

  let bucket = store.get(opts.key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    store.set(opts.key, bucket);
  }

  bucket.count += 1;

  const remaining = Math.max(0, limit - bucket.count);
  const ok = bucket.count <= limit;
  const retryAfterSec = ok ? 0 : Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  return {
    ok,
    limit,
    remaining,
    resetAt: bucket.resetAt,
    retryAfterSec,
  };
}

/**
 * Extract a stable client identifier from a Next.js request. Uses x-forwarded-for
 * if present (trusted reverse proxy assumed), otherwise falls back to a literal
 * "unknown" key. Do NOT use this verbatim if you don't trust upstream proxies.
 */
export function clientKey(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real.trim();
  return 'unknown';
}

/**
 * Build standard rate-limit response headers per IETF draft.
 */
export function rateLimitHeaders(r: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(r.limit),
    'X-RateLimit-Remaining': String(r.remaining),
    'X-RateLimit-Reset': String(Math.ceil(r.resetAt / 1000)),
    ...(r.ok ? {} : { 'Retry-After': String(r.retryAfterSec) }),
  };
}
