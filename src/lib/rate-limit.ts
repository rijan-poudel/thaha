// ---------------------------------------------------------------------------
// Fixed-window rate limiter for public write paths (auth, review submission,
// verification requests).
//
// Scope note: this is a per-process, in-memory limiter. It reliably protects a
// single instance and, more importantly, gives every write path one obvious
// place to hang a real distributed limiter off (Redis / Upstash / Postgres
// advisory locks) — see `rateLimitKey` for the identifier it needs.
//
// It is defense in depth, never the primary control: authorization, validation
// and RLS are what actually stop abuse. This exists so a script cannot hammer
// a public form at line rate from one host.
// ---------------------------------------------------------------------------
import "server-only";

interface Window {
  count: number;
  resetAt: number;
}

const windows = new Map<string, Window>();

/** Evict expired entries so the map cannot grow without bound. */
let lastSweep = Date.now();
function sweep(now: number): void {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  if (windows.size > 5_000) {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
  }
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Consume one unit of quota for `key` within `windowMs`.
 *
 * `windowMs` / `limit` describe the policy; the caller chooses the key. Never
 * key on anything a client fully controls (a submitted id, an email the client
 * typed) — see `getRequestFingerprint`.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const existing = windows.get(key);
  if (!existing || existing.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { ok: true, remaining: limit - existing.count, retryAfterSeconds: 0 };
}

/**
 * Best-effort client identity for rate limiting: the address the request came
 * from, preferring the platform-provided forwarding header.
 *
 * `x-forwarded-for` is client-settable, so this is a fairness bucket, not an
 * identity — a determined caller can rotate it. That is acceptable here: the
 * limit exists to stop casual abuse, and every real identity check in this app
 * is server-resolved from the session.
 */
export async function getRequestFingerprint(): Promise<string> {
  const { headers } = await import("next/headers");
  const hs = await headers();
  const fwd = hs.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = fwd || hs.get("x-real-ip") || "unknown";
  return ip.replace(/[^0-9a-f.:]/gi, "").slice(0, 64) || "unknown";
}
