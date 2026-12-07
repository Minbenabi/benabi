/**
 * Simple in-memory limits for the public chat endpoint (per server instance).
 * Not a security boundary — the real cost ceiling is the spend limit set in the
 * Claude Console. Tunable via env.
 */
const WINDOW_MS = 10 * 60 * 1000;
const PER_IP = Number(process.env.BENABI_CHAT_PER_IP_10MIN ?? 15);
const PER_DAY = Number(process.env.BENABI_CHAT_DAILY_LIMIT ?? 500);

const hits = new Map<string, number[]>();
let day = "";
let dayCount = 0;

export function allow(ip: string, now = Date.now()): boolean {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    dayCount = 0;
  }
  if (dayCount >= PER_DAY) return false;

  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_IP) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  dayCount++;

  // Keep the map from growing without bound.
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return true;
}
