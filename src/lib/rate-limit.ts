interface Bucket {
  timestamps: number[];
}

const MAX_STORE_KEYS = 5000;
const store = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (store.size >= MAX_STORE_KEYS && !store.has(key)) {
    // Evict oldest entry to prevent unbounded memory growth
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }

  const bucket = store.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => t > cutoff);

  if (recent.length >= limit) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000)
    );
    store.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimiterForTests(): void {
  store.clear();
}
