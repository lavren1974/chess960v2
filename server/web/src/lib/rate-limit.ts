// Fixed-window rate limiter kept in process memory.
//
// State lives at module scope. Under `next start` the app is a single Node
// process, so counters survive between requests. They are lost on restart and
// would not be shared if the app ever ran as several instances — accepted, and
// stated here so nobody mistakes it for an oversight.

type Bucket = { count: number; windowStart: number };

const buckets = new Map<string, Bucket>();

// A flood of distinct source addresses must not grow the map without bound:
// the limiter would become the very resource leak it is meant to prevent.
const MAX_TRACKED_KEYS = 10_000;

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the current window closes. Zero when allowed. */
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): RateLimitResult {
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart >= windowMs) {
    if (!bucket && buckets.size >= MAX_TRACKED_KEYS) prune(now, windowMs);
    buckets.set(key, { count: 1, windowStart: now });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count <= limit) return { allowed: true, retryAfterSeconds: 0 };

  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.windowStart + windowMs - now) / 1000)),
  };
}

/**
 * Extracts the client address from an X-Forwarded-For chain.
 *
 * Caddy *appends* the peer address to whatever the client already sent, so the
 * chain reads `<client-supplied…>, <real peer>`. Only the last entry is written
 * by our own proxy; everything to the left is attacker-controlled. Reading the
 * first entry — the usual habit — would let a scraper bypass the limiter with a
 * single forged header.
 */
export function clientAddressFromForwardedFor(
  forwardedFor: string | null | undefined,
): string | null {
  if (!forwardedFor) return null;
  const parts = forwardedFor.split(",");
  const last = parts[parts.length - 1]?.trim();
  return last ? last : null;
}

// Group IPv4 by /24 and IPv6 approximately by /64.
export function networkKey(address: string): string {
  // IPv4-mapped IPv6 (::ffff:1.2.3.4) should bucket as the IPv4 network.
  const mapped = address.lastIndexOf(":");
  const candidate =
    address.includes(":") && address.includes(".") ? address.slice(mapped + 1) : address;

  if (!candidate.includes(":")) {
    const octets = candidate.split(".");
    if (octets.length !== 4) return address;
    return `${octets[0]}.${octets[1]}.${octets[2]}.0/24`;
  }

  return candidate.split(":").slice(0, 4).join(":") + "::/64";
}

/** Drops expired buckets; if all are live, sheds the oldest half. */
function prune(now: number, windowMs: number): void {
  for (const [key, bucket] of buckets) {
    if (now - bucket.windowStart >= windowMs) buckets.delete(key);
  }

  if (buckets.size < MAX_TRACKED_KEYS) return;

  const byAge = [...buckets.entries()].sort((a, b) => a[1].windowStart - b[1].windowStart);
  for (let i = 0; i < Math.ceil(byAge.length / 2); i++) buckets.delete(byAge[i][0]);
}

/** Test seam: drops all counters. */
export function resetRateLimit(): void {
  buckets.clear();
}
