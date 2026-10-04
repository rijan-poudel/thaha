// ---------------------------------------------------------------------------
// Supabase client for SERVER components / server actions — resolves the user's
// session via cookies() securely. Publishable key only.
//   * server-only marker: cannot be imported from client components
//   * session validation always happens here, never from localStorage
// ---------------------------------------------------------------------------
import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabase, getSupabaseConfig } from "@/lib/env";

/**
 * Server Supabase client bound to the current request's cookies.
 * In Next.js 16, `cookies()` is asynchronous, so this factory is async.
 *
 * DELIBERATELY NOT MEMOIZED. `cookies()` returns a store scoped to the request
 * that read it, so caching the client in module scope would bind every later
 * request — including concurrent ones from different users — to the *first*
 * request's session cookies. `createServerClient` performs no I/O at
 * construction time, so building one per call is free and correct.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient> {
  const { url, publishableKey } = requireSupabase("publishable");
  const cookieStore = await cookies();
  return createServerClient(url, publishableKey, {
    cookieOptions: {
      // The sb-* cookie carries the access/refresh tokens. `secure` only in
      // production: Safari refuses Secure cookies over http://localhost, which
      // would silently break local sign-in. httpOnly stays off deliberately —
      // @supabase/ssr's browser client must read this cookie from
      // document.cookie to hydrate its own session (PKCE exchange, sign-out).
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component — cookie writes go through
          // middleware (src/middleware.ts) on the next request instead.
        }
      },
    },
  });
}

/**
 * Resolves the request's current Supabase user (email/password session).
 * Returns null when signed out OR when Supabase is not configured (seed mode).
 * Authorization/roles are NOT decided here — see src/lib/auth/session.ts.
 */
export async function getSupabaseUser(): Promise<{ id: string; email?: string | null } | null> {
  if (!getSupabaseConfig("publishable")) return null; // seed mode
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { id: user.id, email: user.email };
}