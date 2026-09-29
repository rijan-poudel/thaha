// ---------------------------------------------------------------------------
// Server-only session resolver. THE single seam for authentication.
//
// Resolution chain:
//   auth.users (identity, anon client + RLS) -> profiles + profile_roles
//   (authoritative grants, resolved with the *service-role* client so the
//    role list can never be tampered with from the browser).
//
// Rules that never change:
//   * The anon/publishable key is the ONLY key that crosses the network.
//   * SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY stay server-only
//     (this module + migrations).
//   * RLS stays on for every read/write; this module is an app-layer gate on
//     top of Postgres policies, not a replacement.
//   * In seed mode (no Supabase configured) there is no session system, so
//     this returns null and every `require*` guard 404s — nothing that needs
//     a user exists yet.
// ---------------------------------------------------------------------------
import "server-only";
import { getSupabaseUser } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/env";
import { loggers } from "@/lib/observability/logger";
import type { SessionUser, Role, TrustTier } from "./types";

const VALID_ROLES: readonly Role[] = [
  "student",
  "alumni",
  "college_representative",
  "moderator",
  "admin",
];

function toTrustTier(verification: SessionUser["verification"]): TrustTier {
  if (verification === "verified_student") return "verified_current";
  if (verification === "verified_alumni") return "verified_alumni";
  return "community";
}

const PROFILE_SELECT = `
  id,
  username,
  display_name,
  primary_role,
  verification,
  verification_program,
  verification_batch,
  trust_tier
` as const;

interface ProfileRow {
  id: string;
  username: string | null;
  display_name: string | null;
  primary_role: string;
  verification: SessionUser["verification"];
  verification_program: string | null;
  verification_batch: string | null;
  trust_tier: TrustTier;
}

/** Server-authoritative role + profile resolution for an authenticated user. */
async function resolveSessionUser(
  id: string,
  email: string,
): Promise<SessionUser | null> {
  const admin = getSupabaseAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select(PROFILE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (!profile) {
    // Provisioning is handled by the DB trigger (migration 0002); reaching
    // here means that pipeline is missing a step. The id is scrubbed by the
    // logger — an authenticated user id is not verification material, but it
    // is still an account identifier.
    loggers.auth.error("authenticated user has no profile row", { userId: id });
    return null;
  }

  const { data: granted } = await admin
    .from("profile_roles")
    .select("role")
    .eq("profile_id", id);

  const loggedIn = profile as unknown as ProfileRow;

  const roles: Role[] = [
    ...new Set(
      [loggedIn.primary_role, ...(granted?.map((g) => g.role) ?? [])].filter(
        (r): r is Role => VALID_ROLES.includes(r as Role),
      ),
    ),
  ];

  return {
    id,
    email,
    displayName: loggedIn.display_name ?? loggedIn.username,
    roles,
    verification: loggedIn.verification,
    verificationProgram: loggedIn.verification_program,
    verificationBatch: loggedIn.verification_batch,
    trustTier: loggedIn.trust_tier ?? toTrustTier(loggedIn.verification),
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!getSupabaseConfig("publishable")) return null; // seed mode — no session system

  const identity = await getSupabaseUser();
  if (!identity) return null; // no (or invalid) session cookie

  return resolveSessionUser(identity.id, identity.email ?? "");
}

/** Convenience: does the current request carry a session? (for UI states) */
export async function hasSessionUser(): Promise<boolean> {
  return (await getSessionUser()) !== null;
}