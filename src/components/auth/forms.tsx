"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
  type AuthActionResult,
} from "@/lib/auth/actions";

const initial: AuthActionResult = { error: null, notice: null };

function Notice({ state }: { state: AuthActionResult }) {
  return (
    <>
      {state.error ? <p className="formNotice error">{state.error}</p> : null}
      {state.notice ? <p className="formNotice notice">{state.notice}</p> : null}
    </>
  );
}

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, initial);

  return (
    <form action={formAction}>
      <Notice state={state} />
      <label className="fieldLabel" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="inputField"
      />
      <label className="fieldLabel" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        placeholder="••••••••"
        className="inputField"
      />
      <button type="submit" className="primaryButton" disabled={pending}>
        {pending && <span className="buttonSpinner" aria-hidden="true" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <div className="authAlt">
        <Link href="/forgot-password" className="textLink">
          Forgot password?
        </Link>
        {" · "}
        New here?{" "}
        <Link href="/sign-up" className="textLink">
          Create an account
        </Link>
      </div>
    </form>
  );
}

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initial);

  return (
    <form action={formAction}>
      <Notice state={state} />
      <label className="fieldLabel" htmlFor="name">
        Display name
      </label>
      <input
        id="name"
        name="name"
        type="text"
        autoComplete="name"
        placeholder="How the campus will see you"
        className="inputField"
      />
      <label className="fieldLabel" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="inputField"
      />
      <label className="fieldLabel" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="At least 8 characters"
        className="inputField"
      />
      <button type="submit" className="primaryButton" disabled={pending}>
        {pending && <span className="buttonSpinner" aria-hidden="true" />}
        {pending ? "Creating account…" : "Create account"}
      </button>
      <div className="authAlt">
        Already have an account?{" "}
        <Link href="/sign-in" className="textLink">
          Sign in
        </Link>
      </div>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPasswordAction, initial);

  return (
    <form action={formAction}>
      <Notice state={state} />
      <label className="fieldLabel" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="inputField"
      />
      <button type="submit" className="primaryButton" disabled={pending}>
        {pending && <span className="buttonSpinner" aria-hidden="true" />}
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <div className="authAlt">
        Remembered it?{" "}
        <Link href="/sign-in" className="textLink">
          Back to sign in
        </Link>
      </div>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initial);

  return (
    <form action={formAction}>
      <Notice state={state} />
      <label className="fieldLabel" htmlFor="password">
        New password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="At least 8 characters"
        className="inputField"
      />
      <label className="fieldLabel" htmlFor="confirm">
        Confirm new password
      </label>
      <input
        id="confirm"
        name="confirm"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="Once more"
        className="inputField"
      />
      <button type="submit" className="primaryButton" disabled={pending}>
        {pending && <span className="buttonSpinner" aria-hidden="true" />}
        {pending ? "Saving…" : "Set new password"}
      </button>
    </form>
  );
}
