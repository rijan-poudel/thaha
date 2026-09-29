// ---------------------------------------------------------------------------
// Server-authoritative auth + authorization types.
//
// Roles and verification state are ALWAYS read server-side (profiles +
// profile_roles rows, resolved by getSessionUser()). Client components must
// never decide permission — they may render different UI from these values
// only after the server has already authorized the action.
// ---------------------------------------------------------------------------

export type Role =
  | "student"
  | "alumni"
  | "college_representative"
  | "moderator"
  | "admin";

export type VerificationState =
  | "unverified"
  | "pending"
  | "verified_student"
  | "verified_alumni"
  | "rejected"
  | "expired";

/** Maps onto public.review_tier, stamped onto a review at insert time. */
export type TrustTier = "community" | "verified_current" | "verified_alumni";

/**
 * The effective session as reconstructed on the server from:
 *   auth.users (identity)  ->  profiles (display + primary role)  ->  profile_roles (grants)
 *
 * `roles` is the EXPANDED privilege set. A user may hold several roles;
 * adding a role later (e.g. student -> moderator -> admin) must not require
 * reworking the architecture — it is just a new profile_roles row.
 */
export interface SessionUser {
  id: string;
  email: string;
  displayName: string | null;
  /** Effective roles from profile_roles + primary role (server-resolved). */
  roles: Role[];
  /** Public-facing verification subset only — see migration 0002. */
  verification: VerificationState;
  verificationProgram: string | null;
  verificationBatch: string | null;
  /** Derived tier for the reviewer badge avatar. */
  trustTier: TrustTier;
}

/** A role is effectively held if the user has it, or a strictly greater one
 *  on the same seniority line (admin implies moderator privileges). */
export function hasRole(user: Pick<SessionUser, "roles">, role: Role): boolean {
  if (user.roles.includes(role)) return true;
  if (role === "moderator" && user.roles.includes("admin")) return true;
  if (role === "student" && (user.roles.includes("alumni") || user.roles.includes("admin"))) return true;
  return false;
}

export function isVerifiedStudent(user: Pick<SessionUser, "verification">): boolean {
  return user.verification === "verified_student" || user.verification === "verified_alumni";
}