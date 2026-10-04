import { describe, it, expect, vi, beforeEach } from "vitest";
import { rateLimit, rateLimitPeek } from "./rate-limit";

// The shared (Postgres) store path, with the Supabase admin seam mocked out.
// These tests pin the two contracts that matter in production:
//   1. every DB-side failure degrades to the local window — a missing 0006 or
//      an outage must never 500 a write action that used to work;
//   2. bucket keys reach the RPC only as hashes — raw emails/IPs never leave
//      this process.
vi.mock("@/lib/env", () => ({
  getSupabaseConfig: vi.fn(),
}));
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdminClient: vi.fn(),
}));

import { getSupabaseConfig } from "@/lib/env";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const FULL_CONFIG = {
  url: "https://example.supabase.co",
  publishableKey: "pk_test",
  secretKey: "sk_test",
};

type RpcArgs = {
  p_bucket_key: string;
  p_limit: number;
  p_window_seconds: number;
  p_consume: boolean;
};

/** Stub whose rpc() records calls and answers from a queue of results. */
function stubAdmin(...results: Array<Record<string, unknown> | { __error: string }>) {
  const calls: RpcArgs[] = [];
  let i = 0;
  const client = {
    rpc: (_fn: string, args: RpcArgs) => {
      calls.push(args);
      const next = results[Math.min(i++, results.length - 1)] ?? {};
      if ("__error" in next) return Promise.resolve({ data: null, error: { message: next.__error } });
      return Promise.resolve({ data: [next], error: null });
    },
  };
  return { client, calls };
}

beforeEach(() => {
  vi.mocked(getSupabaseConfig).mockReset();
  vi.mocked(getSupabaseAdminClient).mockReset();
});

describe("shared rate-limit store", () => {
  it("falls back to the local window when the DB is unreachable", async () => {
    vi.mocked(getSupabaseConfig).mockReturnValue(FULL_CONFIG);
    vi.mocked(getSupabaseAdminClient).mockImplementation(() => {
      throw new Error("connection refused");
    });

    // The policy still holds — locally. This is the outage posture: capped at
    // limit × instances, never an error thrown into the request.
    expect((await rateLimit("fb-1", 2, 60_000)).ok).toBe(true);
    expect((await rateLimit("fb-1", 2, 60_000)).ok).toBe(true);
    const blocked = await rateLimit("fb-1", 2, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("falls back to the local window when the RPC is missing (migration not pushed)", async () => {
    vi.mocked(getSupabaseConfig).mockReturnValue(FULL_CONFIG);
    const { client } = stubAdmin({ __error: "function public.rate_limit_consume does not exist" });
    vi.mocked(getSupabaseAdminClient).mockReturnValue(client as never);

    expect((await rateLimit("fb-2", 1, 60_000)).ok).toBe(true);
    expect((await rateLimit("fb-2", 1, 60_000)).ok).toBe(false);
  });

  it("honors a verdict from the shared store", async () => {
    vi.mocked(getSupabaseConfig).mockReturnValue(FULL_CONFIG);
    const { client } = stubAdmin({ allowed: false, remaining: 0, retry_after_seconds: 42 });
    vi.mocked(getSupabaseAdminClient).mockReturnValue(client as never);

    const res = await rateLimit("shared-1", 5, 60_000);
    expect(res.ok).toBe(false);
    expect(res.remaining).toBe(0);
    expect(res.retryAfterSeconds).toBe(42);
  });

  it("sends window and limit as seconds/ints and hashes the bucket key", async () => {
    vi.mocked(getSupabaseConfig).mockReturnValue(FULL_CONFIG);
    const { client, calls } = stubAdmin({ allowed: true, remaining: 4, retry_after_seconds: 0 });
    vi.mocked(getSupabaseAdminClient).mockReturnValue(client as never);

    await rateLimit("auth:signin:acct:person@example.com", 5, 90_000);
    expect(calls[0]?.p_limit).toBe(5);
    expect(calls[0]?.p_window_seconds).toBe(90);
    expect(calls[0]?.p_consume).toBe(true);
    // 64 hex chars = sha256 hex; the raw email must not appear anywhere.
    expect(calls[0]?.p_bucket_key).toMatch(/^[0-9a-f]{64}$/);
    expect(calls[0]?.p_bucket_key).not.toContain("person@example.com");
  });

  it("peeks through the shared store without consuming", async () => {
    vi.mocked(getSupabaseConfig).mockReturnValue(FULL_CONFIG);
    const { client, calls } = stubAdmin({ allowed: true, remaining: 5, retry_after_seconds: 0 });
    vi.mocked(getSupabaseAdminClient).mockReturnValue(client as never);

    await rateLimitPeek("peek-1", 5, 60_000);
    expect(calls[0]?.p_consume).toBe(false);
  });

  it("skips the shared store entirely in seed mode", async () => {
    vi.mocked(getSupabaseConfig).mockReturnValue(null);
    // No mock for the admin client: if the shared path were entered it would
    // throw (factory unmocked → undefined is not a function) — and the local
    // fallback would mask that. Assert via config never asking for "full"
    // credentials is enough: config null short-circuits before the client.
    expect((await rateLimit("seed-1", 1, 60_000)).ok).toBe(true);
    expect(getSupabaseConfig).toHaveBeenCalledWith("full");
    expect(getSupabaseAdminClient).not.toHaveBeenCalled();
  });
});
