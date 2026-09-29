"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

/**
 * Consumes the `code` from a Supabase email link (account confirmation /
 * recovery) using the browser PKCE client, then hands off:
 *   * plain confirmations  -> /profile
 *   * recovery links       -> /reset-password (carries the recovery session)
 */
/** Safe, deterministic message for link-exchange failures. */
function brandLink(err: unknown): string {
  const m = err instanceof Error ? err.message.toLowerCase() : "";
  if (/expired|already used|invalid/i.test(m)) {
    return "That link has expired or was already used — request a new one from the sign-in page.";
  }
  if (/session|missing/i.test(m)) {
    return "The link didn't complete an authenticated session — request a new one.";
  }
  return "That link isn't valid. Request a new one from the sign-in page.";
}

export default function AuthCallback({ code, next }: { code: string; next: string }) {
  const router = useRouter();
  const attempted = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;

    let cancelled = false;
    (async () => {
      try {
        if (!code) {
          // Some flows (OAuth) read the code off the location hash instead.
          const q = new URLSearchParams(window.location.hash.slice(1)).get("access_token");
          if (!q) throw new Error("No authentication code in this link.");
          window.location.hash = "";
        }
        const supabase = await getSupabaseBrowserClient();
        const { error: ex } = await supabase.auth.exchangeCodeForSession(code);
        if (ex) throw ex;
        router.replace(next);
        router.refresh();
      } catch (err) {
        if (!cancelled) setError(brandLink(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, next, router]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="rounded-sm border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">{error}</p>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="font-mono text-[0.68rem] uppercase tracking-widest text-mut">Completing link…</p>
    </div>
  );
}