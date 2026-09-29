// ---------------------------------------------------------------------------
// Centralized server-side authorization guards.
//
// Pages, server actions and API routes ALL route through these functions.
// There is no "the client says I'm an admin" path — permission is decided here,
// on the server, from the session + role lookup (see session.ts), and RLS keeps
// operating underneath as defense in depth.
//
// Deny semantics: an unauthorized access surfaces as a 404 (via notFound())
// rather than a 403, so unprivileged visitors cannot even tell the route exists.
// ---------------------------------------------------------------------------
import "server-only";
import { notFound } from "next/navigation";
import { getSessionUser } from "./session";
import { hasRole, isVerifiedStudent, type Role, type SessionUser } from "./types";
import { getEnv, isDevelopment } from "@/lib/env";

async function assertRole(wanted: Role[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) notFound();
  const ok = wanted.some((role) => hasRole(user, role));
  if (!ok) notFound();
  return user;
}

function devAdminUser(): SessionUser {
  return {
    id: "dev-admin",
    email: "dev@thaha.local",
    displayName: "Dev Admin",
    roles: ["admin"],
    verification: "verified_student",
    verificationProgram: null,
    verificationBatch: null,
    trustTier: "verified_current",
  };
}

/** Any authenticated user. Returns the SessionUser when allowed, else 404. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) notFound();
  return user;
}

/** Authenticated AND currently holding a verified student/alumni badge. */
export async function requireVerifiedStudent(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isVerifiedStudent(user)) notFound();
  return user;
}

/** moderator (or a role above it on the same line, e.g. admin). */
export async function requireModerator(): Promise<SessionUser> {
  return assertRole(["moderator"]);
}

/**
 * admin. The single choke point every admin route, server action and future
 * API definition shares. Roles are resolved server-side from profiles +
 * profile_roles (see session.ts) — never from client metadata — and RLS
 * enforces the same grant underneath. Unauthorized visitors get a 404.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const env = getEnv();
  // Fail CLOSED. `isDevelopment()` is a positive check on NODE_ENV, so a deploy
  // that ships without NODE_ENV set does not quietly satisfy it.
  if (env.ENABLE_ADMIN && isDevelopment()) return devAdminUser();
  return assertRole(["admin"]);
}