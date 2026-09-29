// ---------------------------------------------------------------------------
// Minimal row types for the Supabase-backed repository. These describe the
// columns we read/write; they intentionally mirror the migrations (0001-0003)
// and never hold secrets.
// ---------------------------------------------------------------------------

export type ModerationState = "pending" | "approved" | "rejected" | "needs_review" | "withdrawn" | "hidden";
export type ReviewerTier = "community" | "verified_current" | "verified_alumni";
export type VerificationState = "unverified" | "pending" | "verified_student" | "verified_alumni" | "rejected" | "expired";

export interface UniversityRow {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  type: string;
  established: number | null;
  city: string | null;
  website: string | null;
  description: string | null;
  created_at: string;
}

export interface CollegeRow {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  university_id: string;
  city: string;
  area: string | null;
  established: number | null;
  type: string;
  kind: string[];
  ownership: string;
  aliases: string[];
  blurb: string | null;
  contact_json: Record<string, unknown>;
  info_verified_at: string | null;
  source_note: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProgramRow {
  id: string;
  slug: string;
  name: string;
  long_name: string | null;
  description: string | null;
  is_demo: boolean;
}

export interface CollegeProgramRow {
  college_id: string;
  program_id: string;
  seats: number | null;
  intakes: string[];
  semester_system: boolean;
  internship_note: string | null;
  schedule_note: string | null;
  notes: string | null;
  fee_json: Record<string, unknown>;
}

export interface ReviewRow {
  id: string;
  college_id: string;
  program_id: string | null;
  reviewer_id: string;
  batch: string | null;
  paid_fees: string | null;
  text: string;
  wish_iknew: string | null;
  overall_value: number | null;
  dimension_scores: Record<string, number>;
  tier: ReviewerTier;
  verified_at: string | null;
  moderation: ModerationState;
  helpful_count: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

/** the public-safe subset of a review author (joined from profiles). */
export interface ReviewAuthorRow {
  username: string | null;
  display_name: string | null;
  verification: VerificationState;
  verification_program: string | null;
  verification_batch: string | null;
  trust_tier: ReviewerTier;
}

export interface ProfileRow {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  city: string | null;
  primary_role: string;
  trust_tier: ReviewerTier;
  verification: VerificationState;
  verification_program: string | null;
  verification_batch: string | null;
  created_at: string;
  updated_at: string;
}

export interface MetricScoreRow {
  college_id: string;
  dimension_id: string;
  score: number;
  count: number;
  trend: number;
  as_of: string;
}

export interface ThreadRow {
  id: string;
  slug: string;
  college_id: string | null;
  title: string;
  body: string;
  author_id: string;
  tag: string | null;
  votes: number;
  moderation: ModerationState;
  is_demo: boolean;
  created_at: string;
}