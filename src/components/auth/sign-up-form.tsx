"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction } from "@/lib/auth/actions";
import { Field, AuthNotice, inputCls } from "@/components/auth/auth-shell";

const initial = { error: null, notice: null };

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initial);

  return (
    <form action={formAction} className="space-y-5">
      <AuthNotice kind="error" text={state.error ?? ""} />
      <AuthNotice kind="notice" text={state.notice ?? ""} />

      <Field label="Display name (optional)">
        <input
          name="name"
          type="text"
          autoComplete="name"
          placeholder="How the file should thank you"
          className={inputCls}
        />
      </Field>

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

      <Field label="Password">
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

      <button
        type="submit"
        disabled={pending}
        className="rounded-pill border border-ink bg-ink px-6 py-3 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
      >
        {pending ? "Creating…" : "Create account"}
      </button>

      <p className="border-t border-line pt-4 text-sm text-mut dark:border-white/10">
        A student account. Neither the anon key nor the service-role key
        decides what you can see — the server does.
        <br />
        <Link href="/sign-in" className="font-medium text-signal hover:text-ink dark:hover:text-cream">
          Already have an account? Sign in
        </Link>
      </p>
    </form>
  );
}