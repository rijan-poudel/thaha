// ---------------------------------------------------------------------------
// Real (Supabase-backed) review pipeline — the vertical slice service layer.
//
// EVERYTHING user-generated flows through here and ONLY here. Components and
// server actions never touch `supabase.from(...)` directly; this module is the
// boundary between the UI and Postgres (see src/lib/data/repository.ts).
//
//   READ (public)        request-scoped client + RLS — approved reviews only
//   WRITE (submit)       request-scoped client + RLS — "insert own review" policy
//   MODERATE / VERIFY    request-scoped client + RLS — role check enforced HERE,
//                        in addition to the calling route's requireAdmin()
//
// Every read degrades to an empty result (never a throw) when Supabase is not
// configured, so the demo/seed build renders the same pages without 500s.
// ---------------------------------------------------------------------------
import "server-only";
import { cache } from "react";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDataSource, getSupabaseConfig } from "@/lib/env";
import { loggers } from "@/lib/observability/logger";
import { DIMENSIONS } from "@/lib/data/dimensions";
import { PROGRAMS } from "@/lib/data/programs";
import { hasRole, type SessionUser } from "@/lib/auth/types";
import { getCollege, collegePrograms } from "@/lib/data/db";
import type { Review, ReviewerTier, CollegeMetrics } from "@/lib/data/types";
import type {
  ReviewRow,
  ReviewAuthorRow,
  ModerationState,
  ReviewerTier as DbTier,
} from "@/lib/supabase/types";

// ---------------------------------------------------------------------------
// domain <-> db mapping helpers
// ---------------------------------------------------------------------------

const TIER_TO_DOMAIN: Record<DbTier, ReviewerTier> = {
  community: "community",
  verified_current: "verified-current",
  verified_alumni: "verified-alumni",
};

const DIMENSION_IDS = new Set(DIMENSIONS.map((d) => d.id));

/**
 * -1/0/+1 judgment (reviews.dimension_scores) -> 0-100, the scale the whole
 * read model speaks. `metric_scores.score` is already stored on 0-100, so the
 * two paths are comparable — they are not the same scale at rest, and must not
 * be treated as if they were.
 */
const toPercent = (v: number) => (v + 1) * 50;

/**
 * Is the Postgres layer actually usable? In seed mode (the default demo build)
 * there is no database, so every read here answers with an empty result rather
 * than throwing. Callers can then render one code path for both modes.
 *
 * Exported for the sibling services (threads, votes) — one definition of
 * "the live datastore path is on", not three that can drift.
 */
export function realDataEnabled(): boolean {
  return getDataSource() !== "seed" && Boolean(getSupabaseConfig("publishable"));
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Map a caller-supplied college reference onto a `colleges.id` (uuid). Pages
 * resolve colleges through the seed catalog, whose ids are slugs; the reviews
 * tables key on the uuid FK. The two worlds share the slug, so: a uuid goes
 * through `id`, anything else through `slug`. (Filtering the uuid column with
 * a non-uuid string would make Postgres itself error, not just match nothing.)
 *
 * Memoized per request: a single page render resolves the same college several
 * times (reviews + metrics + stats all start from the seed slug), and each
 * miss was another round trip.
 *
 * Exported for threads-service — the same catalog→uuid bridge governs every
 * user-generated write path.
 */
export const resolveCollegeRef = cache(async (idOrSlug: string): Promise<string | null> => {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("colleges")
    .select("id")
    .eq(UUID_RE.test(idOrSlug) ? "id" : "slug", idOrSlug)
    .maybeSingle();
  if (error) {
    loggers.db.error("college lookup failed", { code: error.code });
    return null;
  }
  return ((data as { id?: string } | null)?.id) ?? null;
});

/**
 * Resolve a live college row's slug — for building revalidation paths, where a
 * uuid from the DB has to map back to the route's slug segment.
 */
export const realCollegeSlugFor = cache(async (idOrSlug: string): Promise<string | null> => {
  if (!realDataEnabled() || !idOrSlug) return null;
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("colleges")
    .select("slug")
    .eq(UUID_RE.test(idOrSlug) ? "id" : "slug", idOrSlug)
    .maybeSingle();
  if (error) {
    loggers.db.error("college slug lookup failed", { code: error.code });
    return null;
  }
  return ((data as { slug?: string } | null)?.slug) ?? null;
});

/** Batch public_profiles lookup — shared by every feed that renders authors. */
export const authorsFor = cache(async (reviewerIds: string[]): Promise<Map<string, ReviewAuthorRow>> => {
  const ids = [...new Set(reviewerIds)];
  if (!ids.length) return new Map();
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("public_profiles")
    .select("id, username, display_name, verification, verification_program, verification_batch, trust_tier")
    .in("id", ids);
  if (error) {
    // Reviews still render (author falls back to "student") but the gap must
    // be visible in logs — a broken public_profiles read is not "no authors".
    loggers.db.error("author lookup failed", { code: error.code });
  }
  const map = new Map<string, ReviewAuthorRow>();
  for (const row of data ?? []) map.set(row.id as string, row as unknown as ReviewAuthorRow);
  return map;
});

function toReview(row: ReviewRow, author: ReviewAuthorRow | undefined): Review {
  const dims: Record<string, number> = {};
  for (const [k, v] of Object.entries(row.dimension_scores ?? {})) {
    if (DIMENSION_IDS.has(k) && typeof v === "number") dims[k] = toPercent(v);
  }
  const tier = TIER_TO_DOMAIN[row.tier] ?? "community";
  return {
    id: row.id,
    collegeId: row.college_id,
    programId: row.program_id ?? "",
    reviewerTier: tier,
    reviewer: author?.display_name ?? author?.username ?? "student",
    batch: row.batch ?? "",
    dimensions: dims,
    overallValue: row.overall_value ?? 0,
    paidFees: row.paid_fees ?? "",
    wishIKnew: row.wish_iknew ?? "—",
    text: row.text,
    date: row.created_at.slice(0, 10),
    helpful: row.helpful_count ?? 0,
    ...(tier !== "community"
      ? { verifiedNote: author?.verification === "verified_alumni" ? "Verified alumni" : "Verified student" }
      : {}),
  };
}

// ---------------------------------------------------------------------------
// public reads (RLS-backed)
// ---------------------------------------------------------------------------

export const getRealReviews = cache(async (collegeId: string): Promise<Review[]> => {
  if (!realDataEnabled()) return [];
  const realCollegeId = await resolveCollegeRef(collegeId);
  if (!realCollegeId) return [];
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id, college_id, program_id, reviewer_id, batch, paid_fees, text, wish_iknew, overall_value, dimension_scores, tier, moderation, helpful_count, is_demo, created_at")
    .eq("college_id", realCollegeId)
    .eq("moderation", "approved")
    .eq("is_demo", false)
    .order("created_at", { ascending: false });
  if (error) {
    // Degrading to "no reviews" is the documented read behavior, but a DB
    // outage must never be indistinguishable from an empty queue in the logs.
    loggers.db.error("review read failed", { code: error.code, collegeId });
    return [];
  }

  const rows = data as unknown as ReviewRow[];
  if (!rows.length) return [];

  const authors = await authorsFor(rows.map((r) => r.reviewer_id));
  return rows
    .map((r) => toReview(r, authors.get(r.reviewer_id)))
    .filter((r) => (r.text?.trim().length ?? 0) > 0);
});

export interface RealReviewStats {
  total: number;
  verified: number;
  community: number;
  avgValue: number;
}

export function statsFrom(reviews: Review[]): RealReviewStats {
  const verified = reviews.filter((r) => r.reviewerTier !== "community").length;
  const avgValue = reviews.length
    ? Math.round(reviews.reduce((a, r) => a + r.overallValue, 0) / reviews.length)
    : 0;
  return { total: reviews.length, verified, community: reviews.length - verified, avgValue };
}

/** Real metrics (metric_scores) for a college — null when nothing published yet. */
export const getRealMetrics = cache(async (collegeId: string): Promise<CollegeMetrics | null> => {
  if (!realDataEnabled()) return null;
  const realCollegeId = await resolveCollegeRef(collegeId);
  if (!realCollegeId) return null;
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("metric_scores")
    .select("college_id, dimension_id, score, count, trend, as_of")
    .eq("college_id", realCollegeId);
  if (error) {
    loggers.db.error("metric read failed", { code: error.code, collegeId });
    return null;
  }

  const rows = (data ?? []) as unknown as { college_id: string; dimension_id: string; score: number; count: number; trend: number; as_of: string }[];
  if (!rows.length) return null;

  // Each dimension carries its own respondent count (reviewers only answer what
  // they experienced), so summing them double-counts anyone who rated more than
  // one dimension. The response base is the largest single cohort — the only
  // figure that means "based on N responses" without overstating it.
  const responseBase = rows.reduce((max, r) => Math.max(max, r.count), 0);
  const updated = rows.reduce((a, r) => (r.as_of > a ? r.as_of : a), "");

  return {
    collegeId,
    scores: rows.map((r) => ({
      dimensionId: r.dimension_id,
      score: Math.round(r.score),
      count: r.count,
      trend: Math.round(r.trend),
    })),
    responseBase,
    updated,
  };
});

// ---------------------------------------------------------------------------
// write path — submit a structured review
// ---------------------------------------------------------------------------

// -1/+1 across any dimension the reviewer faced (absent = not experienced).
const DIMENSION_JUDGMENT = z.record(z.string(), z.number().int().min(-1).max(1));
const REVIEW_TEXT_MIN = 20;
const REVIEW_TEXT_MAX = 4000;

export interface SubmitReviewInput {
  collegeId: string;
  programId: string;
  batch?: string;
  paidFees?: string;
  text: string;
  wishIKnew?: string;
  dimensionScores: Record<string, number>;
}

export type SubmitReviewResult =
  | { ok: true; reviewId: string }
  | { ok: false; code: "auth" | "invalid" | "missing-college" | "duplicate" | "unknown"; error: string };

export async function submitReview(input: SubmitReviewInput): Promise<SubmitReviewResult> {
  const text = input.text.trim();
  if (text.length < REVIEW_TEXT_MIN) {
    return { ok: false, code: "invalid", error: `A review needs substance — at least ${REVIEW_TEXT_MIN} characters.` };
  }
  if (text.length > REVIEW_TEXT_MAX) {
    return { ok: false, code: "invalid", error: `Keep it under ${REVIEW_TEXT_MAX} characters — punchy dispatches read better.` };
  }

  const dims = DIMENSION_JUDGMENT.safeParse(input.dimensionScores);
  const judged = dims.success
    ? Object.fromEntries(Object.entries(dims.data).filter(([k]) => DIMENSION_IDS.has(k)))
    : {};
  if (!Object.keys(judged).length) {
    return { ok: false, code: "invalid", error: "Score at least one dimension you actually experienced." };
  }

  if (!realDataEnabled()) {
    // Demo / seed build: the seed catalog is the source of truth and nothing
    // is stored — the confirmation page labels this outcome as a demo.
    const college = getCollege(input.collegeId);
    if (!college) return { ok: false, code: "missing-college", error: "That college isn't in the file." };
    const programs = collegePrograms(input.collegeId);
    if (!programs.some((p) => p.programId === input.programId)) {
      return { ok: false, code: "invalid", error: "Choose a program this college actually offers." };
    }
    return { ok: true, reviewId: `demo-${college.id}-${Date.now()}` };
  }

  const user = await getSessionUser();
  if (!user) return { ok: false, code: "auth", error: "Sign in to submit a review — the file needs shoulders, not ghosts." };

  const supabase = await getSupabaseServerClient();

  // reviews.college_id is a uuid FK to the live colleges table — the seed
  // catalog's slug ids are not insertable, and a college that exists only in
  // the seed is genuinely not reviewable. Same for the program association.
  const realCollegeId = await resolveCollegeRef(input.collegeId.trim());
  if (!realCollegeId) {
    return { ok: false, code: "missing-college", error: "That college isn't in the live file yet — or the file couldn't be reached. Try again in a moment." };
  }
  const { data: programLink, error: programLinkErr } = await supabase
    .from("college_programs")
    .select("program_id")
    .eq("college_id", realCollegeId)
    .eq("program_id", input.programId)
    .maybeSingle();
  if (programLinkErr) {
    loggers.db.error("college_programs lookup failed", { code: programLinkErr.code });
    return { ok: false, code: "unknown", error: "Your review could not be saved. Try again in a moment." };
  }
  if (!programLink) {
    return { ok: false, code: "invalid", error: "Choose a program this college actually offers." };
  }

  const batch = input.batch ? String(input.batch).trim().slice(0, 20) : null;
  const wishIKnew = input.wishIKnew?.trim().slice(0, 500) || null;
  const paidFees = input.paidFees?.trim().slice(0, 60) || null;
  const rawValues = Object.values(judged);
  const overallValue = Math.round(rawValues.reduce((a, v) => a + (v + 1) * 50, 0) / rawValues.length);
  const dimensionScores = judged as Record<string, number>;
  // The tier is a server-authoritative value from profiles/profile_roles — it is
  // never accepted from the client, and a DB trigger re-derives it on write.
  const tier: DbTier = user.trustTier;

  // ---- persist through RLS (server client carries the session identity) ----
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      college_id: realCollegeId,
      program_id: input.programId,
      reviewer_id: user.id,
      batch,
      paid_fees: paidFees,
      text,
      wish_iknew: wishIKnew,
      overall_value: overallValue,
      dimension_scores: dimensionScores,
      tier,
      moderation: "pending",
      is_demo: false,
    })
    .select("id, moderation")
    .single();

  if (error) {
    // unique enforced by idx_reviews_one_active
    if (error.code === "23505" || /one active/i.test(error.message)) {
      return {
        ok: false,
        code: "duplicate",
        error: "You already have an active review for this college and program. Publish or withdraw it before re-submitting.",
      };
    }
    // Provider text names tables, columns and constraints — log it, never show it.
    loggers.ingest.error("review insert failed", {
      collegeId: realCollegeId,
      programId: input.programId,
      code: error.code,
    });
    return { ok: false, code: "unknown", error: "Your review could not be saved. Try again in a moment." };
  }

  loggers.ingest.info("review submitted", { reviewId: data?.id, collegeId: realCollegeId, moderation: "pending" });
  return { ok: true, reviewId: (data?.id ?? "") as string };
}

// ---------------------------------------------------------------------------
// moderation
//
// RLS is the backstop, but RLS is not the only control: these functions check
// the caller's role themselves. A service seam that trusts "the route already
// checked" is one refactor away from an unauthenticated write, and the actor
// recorded in the audit trail must come from the resolved session, never from a
// caller-supplied argument.
// ---------------------------------------------------------------------------

/** Resolves the actor, or returns why moderation is unavailable. */
async function requireModeratorActor(
  role: "moderator" | "admin" = "moderator",
): Promise<
  { ok: true; supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>; user: SessionUser } | { ok: false; error: string }
> {
  if (!realDataEnabled()) return { ok: false, error: "Moderation is unavailable in this build." };
  const user = await getSessionUser();
  if (!user || !hasRole(user, role)) {
    loggers.moderation.warn("unauthorized moderation access attempt", { required: role });
    return { ok: false, error: "Not allowed." };
  }
  return { ok: true, supabase: await getSupabaseServerClient(), user };
}

export async function getReviewQueue(): Promise<ReviewRow[]> {
  const actor = await requireModeratorActor();
  if (!actor.ok) return [];
  const { supabase } = actor;
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .in("moderation", ["pending", "needs_review"])
    .eq("is_demo", false)
    .order("created_at", { ascending: true });
  if (error) {
    // The admin page renders "queue is clear" for an empty list — an outage
    // must be distinguishable from a quiet queue, at least in the logs.
    loggers.db.error("review queue read failed", { code: error.code });
    return [];
  }
  return data as unknown as ReviewRow[];
}

export type ModerationAction = "approve" | "reject" | "hide";

const MOD_STATE: Record<ModerationAction, ModerationState> = {
  approve: "approved",
  reject: "rejected",
  hide: "hidden",
};

export type ModerationResult =
  | { ok: true; moderation: ModerationState }
  | { ok: false; error: string };

/**
 * Applies a moderation verdict through the acting admin's own session (RLS:
 * "admin manage reviews" update + "moderator manage queue" audit insert), so
 * the audit_log trigger stamps the real actor. Metric recompute runs in the
 * DB (on_review_moderation) after the state change.
 */
export async function setReviewModeration(
  reviewId: string,
  action: ModerationAction,
  note?: string,
): Promise<ModerationResult> {
  if (!/^[0-9a-f-]{36}$/i.test(reviewId)) return { ok: false, error: "That review id isn't valid." };
  if (!(action in MOD_STATE)) return { ok: false, error: "Unknown moderation action." };

  // The verdict UPDATE runs under RLS ("admin manage reviews" = is_admin()),
  // so the app-layer check must demand the same role — accepting a moderator
  // here would turn the RLS denial into a confusing generic failure.
  const actor = await requireModeratorActor("admin");
  if (!actor.ok) return { ok: false, error: actor.error };
  const { supabase, user } = actor;
  const next = MOD_STATE[action];

  const { data: row } = await supabase.from("reviews").select("id, college_id, moderation").eq("id", reviewId).maybeSingle();
  if (!row) return { ok: false, error: "That review is gone from the queue." };
  if (row.moderation === next) return { ok: false, error: "That review is already in that state." };

  const { error } = await supabase
    .from("reviews")
    .update({ moderation: next, updated_at: new Date().toISOString() })
    .eq("id", reviewId);

  if (error) {
    loggers.moderation.error("moderation update failed", { reviewId, action, code: error.code });
    return { ok: false, error: "The verdict could not be applied. Try again." };
  }

  // Audit record — ALWAYS written, even without a note, so the trail is
  // complete. The reviewer is the RESOLVED session, never a caller argument.
  const { error: queueErr } = await supabase.from("moderation_queue").insert({
    target_kind: "review",
    target_id: reviewId,
    reason: note?.trim().slice(0, 500) || null,
    status: next,
    reviewer_id: user.id,
    decided_at: new Date().toISOString(),
  });
  if (queueErr) {
    loggers.moderation.error("moderation audit write failed", { reviewId, action });
    return { ok: false, error: "Verdict applied but the audit log failed — escalate to an admin." };
  }

  loggers.moderation.info("moderation applied", { reviewId, action, actor: user.id });

  // The verdict changes what the public review page renders; revalidate both
  // the queue and the affected college so a refresh is never stale. The row's
  // college_id is a uuid — the seed lookups can't resolve it, so ask the DB.
  revalidatePath("/admin");
  const slug = getCollege(row.college_id)?.slug ?? (await realCollegeSlugFor(row.college_id));
  if (slug) revalidatePath(`/college/${slug}/reviews`);
  revalidatePath("/college/[slug]/reviews", "page");

  return { ok: true, moderation: next };
}

// ---------------------------------------------------------------------------
// verification
// ---------------------------------------------------------------------------

export interface VerificationRequestInput {
  kind: "student" | "alumni";
  programId: string;
  batch: string;
  evidenceNote: string;
}

export type VerificationResult =
  | { ok: true; id: string }
  | { ok: false; code: "auth" | "invalid" | "unknown"; error: string };

export async function requestVerification(input: VerificationRequestInput): Promise<VerificationResult> {
  if (!realDataEnabled()) {
    return { ok: false, code: "unknown", error: "Verification is unavailable in this build — the datastore isn't connected yet." };
  }
  const user = await getSessionUser();
  if (!user) return { ok: false, code: "auth", error: "Sign in to request a campus badge." };

  const kind = input.kind === "alumni" ? "alumni" : "student";
  // Only accept a program that exists in the catalog — otherwise the FK is the
  // only thing rejecting a client-supplied string.
  const programId = PROGRAMS.some((p) => p.id === input.programId) ? input.programId : null;
  const batch = input.batch.trim().slice(0, 20) || null;
  const evidenceNote = input.evidenceNote.trim();
  if (!evidenceNote) {
    return { ok: false, code: "invalid", error: "Describe the proof you can provide (ID card, transcript, verified email domain…)." };
  }

  // insert through the user's own RLS session ("submit verification"); the
  // moderation_queue entry is filed by the DB trigger, not the app.
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("identity_verifications")
    .insert({
      profile_id: user.id,
      kind,
      program_id: programId,
      batch,
      status: "pending",
      evidence_object_key: null,
      evidence_sha256: null,
      // free-form evidence note for the first slice (no upload infra yet)
      evidence_note: evidenceNote.slice(0, 500),
    })
    .select("id")
    .single();

  if (error) {
    loggers.verification.error("verification insert failed", { kind, code: error.code });
    return { ok: false, code: "unknown", error: "We couldn't file your verification. Try again in a moment." };
  }

  loggers.verification.info("verification filed", { kind, profileId: user.id, status: "pending" });
  return { ok: true, id: data?.id ?? "" };
}