// ---------------------------------------------------------------------------
// Referential-integrity check for the seed layer.
//
// The seed catalog is hand-written, and a hand-written catalog rots: a
// COLLEGE_PROGRAMS row pointing at a program id nobody defines renders as a
// blank label, a thread pointing at a college that no longer exists renders an
// empty room, and neither throws. This turns all of those into a build failure.
//
// It runs from the root layout (a server component), which means `next build`
// executes it while prerendering `/`. One pass per process; the result is
// cached behind a module flag.
// ---------------------------------------------------------------------------
import "server-only";

import { COLLEGES, COLLEGE_PROGRAMS } from "./colleges";
import { UNIVERSITIES } from "./universities";
import { PROGRAMS } from "./programs";
import { DIMENSIONS } from "./dimensions";
import { REVIEWS } from "./reviews";
import { THREADS } from "./threads";
import { TRENDING_QUESTIONS } from "./live";
import { CLAIMS } from "./claims";
import { TIMELINE, SOURCES } from "./timeline";

let checked = false;

function report(issues: string[]): void {
  if (!issues.length) return;
  throw new Error(
    `[data] seed catalog failed referential integrity (${issues.length} issue(s)).\n` +
      issues.map((i) => `  · ${i}`).join("\n") +
      "\nFix the fixture in src/lib/data/ — do not silence this check.",
  );
}

export function assertDataIntegrity(): void {
  if (checked) return;
  checked = true;

  const issues: string[] = [];
  const collegeIds = new Set(COLLEGES.map((c) => c.id));
  const programIds = new Set(PROGRAMS.map((p) => p.id));
  const universityIds = new Set(UNIVERSITIES.map((u) => u.id));
  const dimensionIds = new Set(DIMENSIONS.map((d) => d.id));

  for (const c of COLLEGES) {
    if (!universityIds.has(c.universityId)) issues.push(`college "${c.id}" → unknown university "${c.universityId}"`);
    if (!c.slug) issues.push(`college "${c.id}" has no slug`);
  }
  const seenSlugs = new Set<string>();
  for (const c of COLLEGES) {
    if (seenSlugs.has(c.slug)) issues.push(`duplicate college slug "${c.slug}"`);
    seenSlugs.add(c.slug);
  }

  for (const cp of COLLEGE_PROGRAMS) {
    if (!collegeIds.has(cp.collegeId)) issues.push(`college_program → unknown college "${cp.collegeId}"`);
    if (!programIds.has(cp.programId)) issues.push(`college_program → unknown program "${cp.programId}"`);
  }

  for (const p of PROGRAMS) {
    if (COLLEGE_PROGRAMS.every((cp) => cp.programId !== p.id)) {
      issues.push(`program "${p.id}" is defined but no college offers it (orphan program page)`);
    }
  }
  for (const r of REVIEWS) {
    if (!collegeIds.has(r.collegeId)) issues.push(`review "${r.id}" → unknown college "${r.collegeId}"`);
    if (r.programId && !programIds.has(r.programId)) issues.push(`review "${r.id}" → unknown program "${r.programId}"`);
    for (const d of Object.keys(r.dimensions ?? {})) {
      if (!dimensionIds.has(d)) issues.push(`review "${r.id}" → unknown dimension "${d}"`);
    }
  }

  // THREADS already contains the global (college-less) rooms; GLOBAL_THREADS is
  // a filtered view of it, so iterating both reported every global twice.
  for (const t of THREADS) {
    if (t.collegeId && !collegeIds.has(t.collegeId)) issues.push(`thread "${t.id}" → unknown college "${t.collegeId}"`);
  }
  // replyCount is derived from `replies` in threads.ts, so this only guards
  // against a regression that reintroduces a hand-written count.
  const threadById = new Map(THREADS.map((t) => [t.id, t]));
  for (const t of THREADS) {
    if (t.replies.length !== t.replyCount) {
      issues.push(`thread "${t.id}" declares replyCount ${t.replyCount} but carries ${t.replies.length}`);
    }
  }
  // The trending rail links into rooms and prints their reply counts; if the
  // two disagree the home page and the room page contradict each other.
  for (const t of TRENDING_QUESTIONS) {
    if (!t.link) continue;
    const id = t.link.replace(/^.*\//, "");
    const thread = threadById.get(id);
    if (!thread) issues.push(`trending "${t.id}" → unknown thread "${id}"`);
    else if (thread.replyCount !== t.replyCount) {
      issues.push(`trending "${t.id}" claims ${t.replyCount} replies but thread "${id}" has ${thread.replyCount}`);
    }
  }

  for (const c of CLAIMS) {
    if (!collegeIds.has(c.collegeId)) issues.push(`claim "${c.id}" → unknown college "${c.collegeId}"`);
    const total = Object.values(c.distribution ?? {}).reduce((a, b) => a + b, 0);
    if (total > c.count) {
      issues.push(`claim "${c.id}" distribution sums to ${total} but count is ${c.count}`);
    }
  }

  for (const t of TIMELINE) {
    if (!collegeIds.has(t.collegeId)) issues.push(`timeline "${t.id}" → unknown college "${t.collegeId}"`);
  }
  for (const s of SOURCES) {
    if (!collegeIds.has(s.collegeId)) issues.push(`source "${s.id}" → unknown college "${s.collegeId}"`);
  }

  report(issues);
}
