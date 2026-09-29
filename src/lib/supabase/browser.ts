// ---------------------------------------------------------------------------
// Supabase client for the BROWSER only (client components, hooks).
//   * uses ONLY the publishable/anon key — never the secret/service role key
//   * cannot be imported from server code (`client-only` marker)
//
// The client is loaded LAZILY on first use. `@supabase/supabase-js` (GoTrue +
// PostgREST + Realtime) is ~253 KB of JavaScript; importing it statically put
// all of it in the initial load of every auth page, even though the SDK is
// only actually needed when the user submits a form. The module-level import
// here is type-only, so nothing is bundled until `getSupabaseBrowserClient()`
// is called.
// ---------------------------------------------------------------------------
import "client-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// publishable values are read straight from process.env — Next inlines
// NEXT_PUBLIC_* into the client bundle, which is exactly what these are for.
// (getEnv()/getSupabaseConfig() live in a server-only module and must never
// be imported here.)
function publishableConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? undefined;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    undefined;
  if (!url || !key) return null;
  return { url, key };
}

let clientPromise: Promise<SupabaseClient> | null = null;

/**
 * Singleton browser Supabase client (publishable credentials only).
 *
 * Must be awaited. Concurrent callers share one in-flight import, so the SDK is
 * fetched at most once per session no matter how many forms mount.
 */
export function getSupabaseBrowserClient(): Promise<SupabaseClient> {
  if (clientPromise) return clientPromise;

  const config = publishableConfig();
  if (!config) {
    // Reject rather than throw synchronously, so a single bad call site gets a
    // clean promise rejection instead of a render-time crash.
    clientPromise = Promise.reject(
      new Error(
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and a publishable key in .env.local.",
      ),
    );
    return clientPromise;
  }

  clientPromise = import("@supabase/ssr").then(({ createBrowserClient }) =>
    createBrowserClient(config.url, config.key),
  );
  return clientPromise;
}
