// ---------------------------------------------------------------------------
// SERVICE-ROLE Supabase client — SERVER-ONLY operational module.
//   * carries the secret key; must NEVER be imported from client code
//     (the `server-only` marker turns any client import into a build error)
//   * used only for: session/role lookup, aggregation, moderation finalization,
//     profile provisioning — i.e. things RLS cannot let the browser do itself.
//   * all user-facing data access still goes through RLS (this client is never
//     wired into a component).
// ---------------------------------------------------------------------------
import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabase } from "@/lib/env";

let admin: SupabaseClient | null = null;

export function getSupabaseAdminClient(): SupabaseClient {
  if (admin) return admin;
  const { url, secretKey } = requireSupabase("full");
  if (!secretKey) {
    throw new Error(
      "A service-role secret key is required for this operation but was not configured (SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY).",
    );
  }
  admin = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return admin;
}