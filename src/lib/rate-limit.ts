const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const hits = new Map<string, number[]>();

/**
 * Best-effort limit per IP. Memory is per server instance, so treat this as a
 * speed bump and set a spend limit on the API key as well.
 */
export function isRateLimited(ip: string, now = Date.now()): boolean {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}
