import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { rateLimit, rateLimitPeek } from "./rate-limit";

// No Supabase env vars are set under vitest, so the shared (Postgres) store is
// off and every call takes the local in-memory window. The shared path and its
// fallback behavior have their own suite: rate-limit-shared.test.ts.
describe("rateLimit", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("consumes quota until the limit, then blocks with a retry hint", async () => {
    for (let i = 0; i < 3; i++) expect((await rateLimit("k", 3, 60_000)).ok).toBe(true);
    const blocked = await rateLimit("k", 3, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it("opens a fresh window after the old one expires", async () => {
    for (let i = 0; i < 3; i++) await rateLimit("k2", 3, 60_000);
    expect((await rateLimit("k2", 3, 60_000)).ok).toBe(false);
    vi.advanceTimersByTime(60_001);
    expect((await rateLimit("k2", 3, 60_000)).ok).toBe(true);
  });

  it("isolates keys", async () => {
    await rateLimit("a", 1, 60_000);
    expect((await rateLimit("a", 1, 60_000)).ok).toBe(false);
    expect((await rateLimit("b", 1, 60_000)).ok).toBe(true);
  });
});

describe("rateLimitPeek", () => {
  it("never consumes quota", async () => {
    for (let i = 0; i < 10; i++) expect((await rateLimitPeek("p", 5, 60_000)).ok).toBe(true);
    // a real consume still sees the full quota — peeks cost nothing
    expect((await rateLimit("p", 5, 60_000)).ok).toBe(true);
  });

  it("reports exhaustion created by real consumes", async () => {
    for (let i = 0; i < 5; i++) await rateLimit("q", 5, 60_000);
    const peek = await rateLimitPeek("q", 5, 60_000);
    expect(peek.ok).toBe(false);
    expect(peek.remaining).toBe(0);
  });

  it("reports remaining quota without touching it", async () => {
    await rateLimit("r", 4, 60_000);
    expect((await rateLimitPeek("r", 4, 60_000)).remaining).toBe(3);
    expect((await rateLimitPeek("r", 4, 60_000)).remaining).toBe(3);
  });
});
