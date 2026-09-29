"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction } from "@/lib/auth/actions";
import { Field, AuthNotice, inputCls } from "@/components/auth/auth-shell";

const initial = { error: null, notice: null };

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, initial);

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

      <Field label="Password">
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className={inputCls}
        />
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="rounded-pill border border-ink bg-ink px-6 py-3 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal disabled:opacity-40 dark:border-cream dark:bg-cream dark:text-night"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <Link href="/forgot-password" className="microlabel text-signal transition-colors hover:text-ink dark:hover:text-cream">
          Forgot password →
        </Link>
      </div>

      <p className="border-t border-line pt-4 text-sm text-mut dark:border-white/10">
        New to thaha?{" "}
        <Link href="/sign-up" className="font-medium text-signal hover:text-ink dark:hover:text-cream">
          Create an account
        </Link>
      </p>
    </form>
  );
}