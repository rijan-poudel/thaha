// ---------------------------------------------------------------------------
// Search index + scoring — deliberately isolated from db.ts.
//
// `SearchPalette` is a client component, and importing `searchEntities` from
// db.ts dragged the entire seed layer (all 27 reviews, 12 threads, 16 claims,
// the timeline, every source) into the browser bundle to search 26 entities.
// This module imports ONLY the three catalogs the index is built from, so the
// palette ships a few KB instead of the whole datastore.
//
// The scorer is pure and index-injected, which also makes it trivial to swap
// for a server-side index later without touching the component.
// ---------------------------------------------------------------------------
import { COLLEGES } from "./colleges";
import { UNIVERSITIES } from "./universities";
import { PROGRAMS } from "./programs";

export interface SearchItem {
  type: "college" | "university" | "program";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  meta: string;
  /** Lowercased haystack, precomputed once — never rebuilt per keystroke. */
  hay: string;
}

const UNIVERSITY_SHORT = new Map(UNIVERSITIES.map((u) => [u.id, u.shortName]));

function build(): SearchItem[] {
  const out: SearchItem[] = [];
  const push = (item: Omit<SearchItem, "hay">) => {
    out.push({ ...item, hay: `${item.title} ${item.subtitle} ${item.meta}`.toLowerCase() });
  };

  for (const c of COLLEGES) {
    push({
      type: "college",
      id: c.id,
      title: c.name,
      subtitle: `${UNIVERSITY_SHORT.get(c.universityId) ?? ""} · ${c.city} · ${c.kind.join(", ")}`,
      href: `/college/${c.slug}`,
      meta: "college",
    });
  }
  for (const u of UNIVERSITIES) {
    push({
      type: "university",
      id: u.id,
      title: u.name,
      subtitle: `${u.shortName} · ${u.city}`,
      href: `/university/${u.slug}`,
      meta: "university",
    });
  }
  for (const p of PROGRAMS) {
    push({
      type: "program",
      id: p.id,
      title: p.name,
      subtitle: p.longName,
      href: `/program/${p.slug}`,
      meta: "program",
    });
  }
  return out;
}

/** Frozen at module load; the catalog is static for the lifetime of the page. */
export const SEARCH_INDEX: readonly SearchItem[] = Object.freeze(build());

/** Back-compat alias for the repository contract (was `searchIndex()`). */
export function searchIndex(): SearchItem[] {
  return [...SEARCH_INDEX];
}

export function searchEntities(query: string, limit = 12): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: { item: SearchItem; score: number }[] = [];

  for (const item of SEARCH_INDEX) {
    let score = 0;
    if (item.hay === q) score = 100;
    else if (item.title.toLowerCase().startsWith(q)) score = 85;
    else if (item.hay.startsWith(q)) score = 80;
    else if (item.hay.includes(q)) score = 55;
    else {
      // Token coverage, weighted toward the title so "bba pokhara" ranks the
      // Pokhara BBA above a college that merely mentions both words.
      let hits = 0;
      let titleHits = 0;
      const title = item.title.toLowerCase();
      for (const tok of tokens) {
        if (item.hay.includes(tok)) hits++;
        if (title.includes(tok)) titleHits++;
      }
      score = hits * 18 + titleHits * 14;
      if (hits === tokens.length) score += 20; // every token matched somewhere
    }
    if (score > 0) scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, limit).map((s) => s.item);
}
