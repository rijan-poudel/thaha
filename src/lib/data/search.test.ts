import { describe, it, expect } from "vitest";
import { searchEntities, SEARCH_INDEX } from "./search";

describe("searchEntities", () => {
  it("finds a college by name", () => {
    const hits = searchEntities("Aarambh", 8);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]?.type).toBe("college");
    expect(hits.map((h) => h.id)).toContain("aarambh");
  });

  it("finds a college by alias token", () => {
    // Chautari's subtitle/alias tokens must surface it without the exact name
    const hits = searchEntities("chautari", 8);
    expect(hits.map((h) => h.id)).toContain("chautari");
  });

  it("respects the limit", () => {
    expect(searchEntities("a", 3).length).toBeLessThanOrEqual(3);
  });

  it("answers empty queries with nothing (no full-catalog dump)", () => {
    expect(searchEntities("", 10)).toEqual([]);
    expect(searchEntities("   ", 10)).toEqual([]);
  });

  it("indexes all three entity types", () => {
    const types = new Set(SEARCH_INDEX.map((h) => h.type));
    expect(types.has("college")).toBe(true);
    expect(types.has("university")).toBe(true);
    expect(types.has("program")).toBe(true);
  });
});
