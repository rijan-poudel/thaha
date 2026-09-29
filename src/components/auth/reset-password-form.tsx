"use client";

import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import { resetPasswordAction } from "@/lib/auth/actions";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Field, AuthNotice, inputCls } from "@/components/auth/auth-shell";

const initial = { error: null, notice: null };

/** Deterministic, branded messages for link-exchange failures. */
function brandExchange(err: unknown): string {
  const m = err instanceof Error ? err.message.toLowerCase() : "";
  if (/expired|already used|invalid/i.test(m)) {
    return "This reset link has expired or was already used — request a new one from the sign-in page.";
  }
  if (/session|missing/i.test(m)) {
    return "The link didn't complete an authenticated session — request a new one and follow it straight through.";
  }
  return "This reset link is invalid. Request a new one from the sign-in page.";
}

export default function ResetPasswordForm({ code }: { code: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initial);
  const [linkState, setLinkState] = useState<"idle" | "exchanging" | "ready" | "failed">(
    code ? "exchanging" : "ready",
  );
  const [linkError, setLinkError] = useState<string | null>(null);
  const exchanged = useRef(false);

  useEffect(() => {
    if (!code || exchanged.current) return;
    exchanged.current = true;
    (async () => {
      try {
        const supabase = await getSupabaseBrowserClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
        setLinkState("ready");
      } catch (err) {
        setLinkState("failed");
        setLinkError(brandExchange(err));
      }
    })();
  }, [code]);

  if (linkState === "exchanging") {
    return <p className="font-mono text-[0.68rem] uppercase tracking-widest text-mut">Preparing the link…</p>;
  }
  if (linkState === "failed") {
    return <AuthNotice kind="error" text={linkError ?? "This reset link is invalid."} />;
  }

  return (
    <form action={formAction} className="space-y-5">
      <AuthNotice kind="error" text={state.error ?? ""} />
      <AuthNotice kind="notice" text={state.notice ?? ""} />

      <Field label="New password">
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className={inputCls}
        />
      </Field>

      <Field label="Confirm new password">
        <input
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Repeat it, honestly"
          className={inputCls}
        />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="rounded-pill border border-ink bg-ink px-6 py-3 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
      >
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}