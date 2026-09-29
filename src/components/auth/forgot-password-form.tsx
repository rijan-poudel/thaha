"use client";

import { useActionState } from "react";
import { forgotPasswordAction } from "@/lib/auth/actions";
import { Field, AuthNotice, inputCls } from "@/components/auth/auth-shell";

const initial = { error: null, notice: null };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPasswordAction, initial);

  return (
    <form action={formAction} className="space-y-5">
      <AuthNotice kind="error" text={state.error ?? ""} />
      <AuthNotice kind="notice" text={state.notice ?? ""} />

      <Field label="Email">
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className={inputCls}
        />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="rounded-pill border border-ink bg-ink px-6 py-3 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
      >
        {pending ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}