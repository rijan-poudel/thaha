// ---------------------------------------------------------------------------
// REPOSITORY BOUNDARY — the seam between the UI and where data lives.
//
// Components and pages must only talk to this repository's interface (today:
// via the existing functions in db.ts). When thaha moves from the in-memory
// seed layer to PostgreSQL/Supabase, ONLY the implementation here changes:
//
//   UI / components
//        ↓  (import from @/lib/data/*, never raw DB plumbing)
//   data access/service layer  (db.ts aggregations, transformations)
//        ↓
//   repository
//        ├── seedRepository      (current in-memory demo data — unchanged)
//        └── supabaseRepository  (future: Postgres reads, RLS-protected)
//
// There must never be scattered `supabase.from(...)` calls inside components.
// ---------------------------------------------------------------------------

import type { College, CollegeProgram, CollegeMetrics, Dimension, EvidenceSummary, Program, SentimentTag, University, WishQuote } from "./types";
import type { PulseEntry, SearchItem } from "./db";
import * as db from "./db";

/** Everything the product reads today. A Supabase-backed implementation must
 *  satisfy this same contract so the UI never rewrites for a new datastore. */
export interface DataRepository {
  // core entities
  getUniversityBySlug(slug: string): University | undefined;
  getUniversity(id: string): University | undefined;
  getCollegeBySlug(slug: string): College | undefined;
  getCollege(id: string): College | undefined;
  getProgramBySlug(slug: string): Program | undefined;
  getProgram(id: string): Program | undefined;
  collegePrograms(collegeId: string): CollegeProgram[];
  collegesOfUniversity(universityId: string): College[];
  collegesOfProgram(programId: string): College[];
  programCoverage(programId: string): { colleges: number; withFees: number; feeRange: number[] | null };

  // metrics + aggregation (these run INSIDE the repository so the job that
  // recomputes metrics can move to the DB without touching UI code)
  metricsFor(collegeId: string): CollegeMetrics | null;
  allMetrics(): Record<string, CollegeMetrics>;
  dimensionOf(id: string): Dimension | undefined;
  collegePulse(collegeId: string): PulseEntry[];
  reviewStats(collegeId: string): { total: number; verified: number; community: number; avgValue: number };
  evidenceSummary(collegeId: string): EvidenceSummary;
  wishQuotes(collegeId: string): WishQuote[];
  tagsFor(collegeId: string): SentimentTag[];

  // discovery
  searchIndex(): SearchItem[];
  searchEntities(query: string, limit?: number): SearchItem[];
}

/**
 * Current implementation: the in-memory demo layer. db.ts already IS the read
 * model the UI uses, so it satisfies the contract verbatim.
 */
export const seedRepository: DataRepository = db;

/** Picks the active repository. Returns the seed layer until Supabase lands;
 *  flip the production branch here when supabaseRepository is implemented. */
export function getRepository(): DataRepository {
  // TODO(app/supabase): return the supabase-backed repository once the DB
  // connection + data migration exist. Keep the seed available behind an env
  // flag (e.g. DATA_SOURCE=seed|supabase) rather than deleting it.
  return seedRepository;
}