// ---------------------------------------------------------------------------
// Server actions for email+password auth (Supabase). All session writes flow
// through the server client (server-only) so the browser never touches the
// secret key. Cookie mutation is legal in these actions, then we redirect.
// ---------------------------------------------------------------------------
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/env";
import { siteUrl } from "@/lib/site";
import { loggers } from "@/lib/observability/logger";
import { getRequestFingerprint, rateLimit, rateLimitPeek } from "@/lib/rate-limit";

export interface AuthActionResult {
  error: string | null;
  notice: string | null;
}

const EMAIL = z.string().trim().toLowerCase().email();
const PASSWORD = z.string().min(8, "Password must be at least 8 characters.");

const credentials = (formData: FormData) => ({
  email: String(formData.get("email") ?? ""),
  password: String(formData.get("password") ?? ""),
});

function configured(): boolean {
  return Boolean(getSupabaseConfig("publishable"));
}

/**
 * The origin baked into Supabase auth emails (sign-up confirmation, password
 * reset). NEVER the request's `Origin`/`Host` headers — those are
 * attacker-controlled, and a forged one turns every reset link into a
 * credential-theft redirect. See src/lib/site.ts.
 */
function authOrigin(): string {
  return siteUrl();
}

export async function signInAction(
  _prev: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const { email, password } = credentials(formData);
  const parsed = z.object({ email: EMAIL, password: z.string().min(1) }).safeParse({ email, password });
  if (!parsed.success) return { error: "Enter a valid email and password.", notice: null };
  if (!configured()) {
    return { error: "Sign-in isn't available in this build — Supabase is not configured.", notice: null };
  }

  // Two buckets: per-address (stops a distributed guess against one account)
  // and per-connection (stops one host spraying many addresses). The address
  // bucket counts only FAILED attempts — peeked before the attempt, consumed
  // after a failure — so a successful sign-in never burns its own quota. (A
  // hard per-account gate is still DoS-able by someone feeding wrong
  // passwords; the connection bucket and Supabase's own limiter remain the
  // primary controls. See rate-limit.ts for the shared-store upgrade path.)
  const ip = await getRequestFingerprint();
  const acctKey = `auth:signin:acct:${parsed.data.email}`;
  const acctStatus = await rateLimitPeek(acctKey, 8, 15 * 60 * 1000);
  if (!acctStatus.ok) {
    loggers.auth.warn("sign-in rate limited", { scope: "address-failures", retryAfter: acctStatus.retryAfterSeconds });
    return {
      error: `Too many failed sign-in attempts for this address. Try again in ${Math.ceil(acctStatus.retryAfterSeconds / 60)} minute(s).`,
      notice: null,
    };
  }
  const ipLimit = await rateLimit(`auth:signin:ip:${ip}`, 30, 15 * 60 * 1000);
  if (!ipLimit.ok) {
    loggers.auth.warn("sign-in rate limited", { scope: "connection", retryAfter: ipLimit.retryAfterSeconds });
    return {
      error: `Too many sign-in attempts. Try again in ${Math.ceil(ipLimit.retryAfterSeconds / 60)} minute(s).`,
      notice: null,
    };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    await rateLimit(acctKey, 8, 15 * 60 * 1000); // record the failure against the address bucket
    return { error: brandAuthError(error.message), notice: null };
  }
  redirect("/profile");
}

export async function signUpAction(
  _prev: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const { email, password } = credentials(formData);
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const parsed = z.object({ email: EMAIL, password: PASSWORD }).safeParse({ email, password });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the fields above.", notice: null };
  }
  if (!configured()) {
    return { error: "Sign-up isn't available in this build — Supabase is not configured.", notice: null };
  }

  const signupIp = await getRequestFingerprint();
  for (const bucket of [
    `auth:signup:acct:${parsed.data.email}`,
    `auth:signup:ip:${signupIp}`,
  ]) {
    const limit = await rateLimit(bucket, 5, 60 * 60 * 1000);
    if (!limit.ok) {
      loggers.auth.warn("sign-up rate limited", { retryAfter: limit.retryAfterSeconds });
      return {
        error: `Too many sign-up attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).`,
        notice: null,
      };
    }
  }

  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: name || null },
      emailRedirectTo: `${authOrigin()}/auth/callback`,
    },
  });
  if (error) return { error: brandAuthError(error.message, "account"), notice: null };

  if (!data.session) {
    // Email confirmation enabled upstream — hold the signup confirmation page.
    redirect("/sign-in?email=1");
  }
  redirect("/profile");
}

export async function signOutAction(): Promise<void> {
  if (configured()) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.signOut();
    if (error) loggers.auth.warn("sign-out failed", { code: error.code });
  }
  // Clear the rendered "signed in" shell everywhere it was memoized.
  revalidatePath("/", "layout");
  redirect("/");
}

export async function forgotPasswordAction(
  _prev: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const parsed = EMAIL.safeParse(email);
  if (!parsed.success) return { error: "Enter a valid email address.", notice: null };

  // Two send-caps, neither an account oracle: per-connection stops one host
  // spraying many addresses, per-address protects a single inbox from flooding.
  // The reply below is identical in every branch.
  const resetIp = await getRequestFingerprint();
  const resetIpLimit = await rateLimit(`auth:reset:ip:${resetIp}`, 10, 60 * 60 * 1000);
  if (!resetIpLimit.ok) {
    loggers.auth.warn("password reset rate limited", { scope: "connection" });
    return { error: null, notice: "If that address has an account, a reset link is on its way." };
  }

  const resetLimit = await rateLimit(`auth:reset:${parsed.data}`, 3, 60 * 60 * 1000);
  if (!resetLimit.ok) {
    loggers.auth.warn("password reset rate limited");
    return { error: null, notice: "If that address has an account, a reset link is on its way." };
  }

  if (configured()) {
    // A Supabase outage here used to surface as a thrown error and a generic
    // error screen. The page's reply is identical in every branch anyway, so
    // the failure is logged and the same neutral notice returned.
    try {
      const supabase = await getSupabaseServerClient();
      await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: `${authOrigin()}/reset-password`,
      });
    } catch (err) {
      loggers.auth.error("password reset dispatch failed", { err: String(err).slice(0, 120) });
    }
  }
  // Same reply whether or not the account exists — do not leak membership.
  return {
    error: null,
    notice: "If that address has an account, a reset link is on its way.",
  };
}

export async function resetPasswordAction(
  _prev: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const parsed = PASSWORD.safeParse(password);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Password must be ≥8 characters.", notice: null };
  if (password !== confirm) return { error: "The two passwords don't match.", notice: null };
  if (!configured()) {
    return { error: "Password reset isn't available in this build — Supabase is not configured.", notice: null };
  }

  const resetIp = await getRequestFingerprint();
  const setLimit = await rateLimit(`auth:pwset:${resetIp}`, 10, 60 * 60 * 1000);
  if (!setLimit.ok) {
    loggers.auth.warn("password set rate limited");
    return { error: "Too many password changes from this connection. Try again later.", notice: null };
  }

  const supabase = await getSupabaseServerClient();

  // A recovery link's query string is NOT proof of identity. The password may
  // only change for a session the PKCE exchange actually established server-side.
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (!user || userErr) {
    return {
      error: "This link didn't complete an authenticated session — request a new reset link and follow it straight through.",
      notice: null,
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) return { error: brandAuthError(error.message, "reset"), notice: null };
  redirect("/profile");
}

/**
 * Maps a Supabase auth error onto text we are willing to render.
 *
 * Raw provider messages are not shown to users: they leak which addresses are
 * registered, quote internal schema/table names, and are unstable across
 * provider versions. Anything unrecognised becomes a neutral message plus a
 * server-side log line, never the provider string itself.
 */
function brandAuthError(message: string, context: "sign-in" | "account" | "reset" = "sign-in"): string {
  const m = message.toLowerCase();
  loggers.auth.warn("auth error", { context, code: m.split(":")[0]?.slice(0, 60) });

  if (context === "sign-in" && /invalid login|invalid credentials/.test(m)) {
    return "That email and password don't match any account.";
  }
  if (/already registered|already been registered|user already exists/.test(m)) {
    return "That address already has an account — sign in instead, or reset the password.";
  }
  if (/email not confirmed/.test(m)) {
    return "Confirm your email address first — check your inbox for the link we sent.";
  }
  if (/rate limit|too many|over_request/.test(m)) {
    return "Too many attempts just now. Wait a minute and try again.";
  }
  if (/password/i.test(m)) {
    return "That password was rejected — use at least 8 characters.";
  }
  if (context === "account") {
    return "We couldn't create that account. Try again in a moment.";
  }
  if (context === "reset") {
    return "That reset link is no longer valid — request a new one.";
  }
  return "Something went wrong on our side. Try again in a moment.";
}