// ---------------------------------------------------------------------------
// Fixed-window rate limiter for public write paths (auth, review submission,
// verification requests).
//
// Two stores, one policy shape:
//   * SHARED (Postgres) — used whenever the Supabase service role is
//     configured. Buckets live in `rate_limit_buckets` (migration 0006) and
//     the consume is a single atomic RPC, so the limit holds across every
//     app instance. Bucket keys are hashed before they leave this process:
//     keys are composed of emails and IP addresses, and neither belongs in
//     a database table.
//   * LOCAL (in-memory) — the fallback that keeps every guarantee of the old
//     limiter: seed mode (no Supabase), a DB outage, or a migration that has
//     not been pushed yet all degrade here instead of failing the request.
//     Still per-process, so multi-instance deployments during an outage are
//     capped at limit × instances — the documented cost of fail-open.
//
// It is defense in depth, never the primary control: authorization, validation
// and RLS are what actually stop abuse. This exists so a script cannot hammer
// a public form at line rate from one host.
// ---------------------------------------------------------------------------
import "server-only";
import { createHash } from "node:crypto";
import { getSupabaseConfig } from "@/lib/env";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { loggers } from "@/lib/observability/logger";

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
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const shared = await sharedLimit(key, limit, windowMs, true);
  if (shared) return shared;
  return localLimit(key, limit, windowMs);
}

/**
 * Inspect the bucket WITHOUT consuming quota.
 *
 * For limits that must be evaluated before an attempt but should only record
 * failures (e.g. per-account sign-in lockout): peek first, and let the caller
 * consume via `rateLimit` only once the attempt actually fails. Checking with
 * `rateLimit` directly would count successful attempts against the limit too.
 * (Peeking starts no window — only `rateLimit` opens one.)
 */
export async function rateLimitPeek(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const shared = await sharedLimit(key, limit, windowMs, false);
  if (shared) return shared;
  return localPeek(key, limit);
}

// ------------------ shared (Postgres) store ------------------

/**
 * Warn once per process, not per request: until migration 0006 is pushed this
 * fires on every rate-limited call, and the repetition buries real errors.
 * The DB path itself stays armed — a transient outage recovers without a redeploy.
 */
let warnedSharedDown = false;

interface ConsumeRow {
  allowed: boolean;
  remaining: number;
  retry_after_seconds: number;
}

/**
 * Run the policy against the shared store. Returns null whenever the shared
 * store is unavailable (seed mode, missing credentials, RPC missing, DB
 * unreachable) — the caller falls back to the local window. Never throws.
 */
async function sharedLimit(
  key: string,
  limit: number,
  windowMs: number,
  consume: boolean,
): Promise<RateLimitResult | null> {
  if (!getSupabaseConfig("full")) return null;
  try {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase.rpc("rate_limit_consume", {
      p_bucket_key: bucketId(key),
      p_limit: limit,
      p_window_seconds: Math.max(1, Math.round(windowMs / 1000)),
      p_consume: consume,
    });
    if (error) throw new Error(error.message);
    const rows = data as ConsumeRow[] | ConsumeRow | null;
    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row) throw new Error("rate_limit_consume returned no row");
    return {
      ok: Boolean(row.allowed),
      remaining: Math.max(0, Number(row.remaining) || 0),
      retryAfterSeconds: Math.max(0, Math.ceil(Number(row.retry_after_seconds) || 0)),
    };
  } catch (err) {
    if (!warnedSharedDown) {
      warnedSharedDown = true;
      loggers.db.warn(
        "shared rate-limit store unavailable — falling back to per-process memory (is migration 0006 pushed?)",
        { err: String(err).slice(0, 120) },
      );
    }
    return null;
  }
}

/** Bucket keys may contain emails/IPs; the shared store only ever sees a hash. */
function bucketId(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

// ------------------ local (in-memory) store ------------------

function localLimit(key: string, limit: number, windowMs: number): RateLimitResult {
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

function localPeek(key: string, limit: number): RateLimitResult {
  const existing = windows.get(key);
  if (!existing || existing.resetAt <= Date.now()) {
    return { ok: true, remaining: limit, retryAfterSeconds: 0 };
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - Date.now()) / 1000)),
    };
  }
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
