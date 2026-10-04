import { describe, it, expect } from "vitest";
import { COLLEGES } from "@/lib/data/colleges";
import { getCollege, getCollegeBySlug, getProgram, collegePrograms, collegePulse, evidenceSummary, reviewsFor } from "@/lib/data/db";
import { threadsFor } from "@/lib/data/threads";

describe("metrics honesty", () => {
  it("has a hand-set archetype for every seed college — and only for those", () => {
    for (const c of COLLEGES) expect(collegePulse(c.id).length).toBeGreaterThan(0);
    // unknown ids get NO invented pulse (used to fabricate a full 41-dim profile)
    expect(collegePulse("college-not-on-file")).toEqual([]);
  });

  it("seed pulse entries stay on the 0-100 scale with sample sizes", () => {
    for (const c of COLLEGES) {
      for (const p of collegePulse(c.id)) {
        expect(p.score).toBeGreaterThanOrEqual(0);
        expect(p.score).toBeLessThanOrEqual(100);
        expect(p.count).toBeGreaterThan(0);
      }
    }
  });
});

describe("evidence summaries count real rows", () => {
  it("basedOn matches the rows actually on file — no hardcoded boost", () => {
    for (const c of COLLEGES) {
      const s = evidenceSummary(c.id);
      expect(s.basedOn.reviews).toBe(reviewsFor(c.id).length);
      expect(s.basedOn.discussions).toBe(threadsFor(c.id).length);
    }
  });
});

describe("catalog lookups", () => {
  it("round-trips colleges by id and slug", () => {
    for (const c of COLLEGES) {
      expect(getCollege(c.id)?.id).toBe(c.id);
      expect(getCollegeBySlug(c.slug)?.id).toBe(c.id);
    }
    expect(getCollege("nope")).toBeUndefined();
    expect(getCollegeBySlug("nope")).toBeUndefined();
  });

  it("offers only programs that exist in the program catalog", () => {
    for (const c of COLLEGES) {
      for (const cp of collegePrograms(c.id)) {
        expect(getProgram(cp.programId)).toBeDefined();
      }
    }
  });
});
