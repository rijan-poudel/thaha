// ---------------------------------------------------------------------------
// Middleware helper — session/cookie CONTINUITY ONLY.
//
// Strictly limited jobs:
//   * keep the Supabase auth cookies fresh (session refresh)
// It must NOT:
//   * perform business authorization  (guards in src/lib/auth/* do that)
//   * decide admin/mod access          (server-side role lookup only)
//   * touch secrets                    (publishable key only)
// ---------------------------------------------------------------------------
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env";

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const config = getSupabaseConfig("publishable");
  if (!config) {
    // seed mode (no Supabase configured) — nothing to refresh.
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Refreshes the session token when it is about to expire (No auth decisions).
  await supabase.auth.getUser();

  return response;
}