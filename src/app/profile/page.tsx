import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { hasRole } from "@/lib/auth/types";
import { signOutAction } from "@/lib/auth/actions";
import { MicroLabel, Asterisk } from "@/components/design/primitives";

export const metadata: Metadata = { title: "Your profile", robots: { index: false, follow: false } };

const HOLDINGS = [
  ["Your reviews", "Own every word you wrote. Edit, withdraw, or re-verify anytime."],
  ["Verifications", "Prove you belong to a campus once; keep the badge for as long as you hold it."],
  ["Voting ledger", "Every upvote is timestamped and reversible."],
  ["Moderation record", "Your reports, their outcomes — no secret adjudication."],
];

const VERIFICATION_TEXT: Record<string, string> = {
  unverified: "Unverified — add proof later when a badge should mean something",
  pending: "Verification in review by a moderator",
  verified_student: "Verified current student",
  verified_alumni: "Verified alumni",
  rejected: "Verification was rejected — you may re-apply",
  expired: "Verification expired — re-verify to keep the badge",
};

export default async function ProfilePage() {
  const user = await getSessionUser();

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <Asterisk className="mr-1.5" /> profile
          </MicroLabel>
          <h1 className="display-2 mt-2">Your file on this site</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            A profile is a restraint, not a feed. It holds what you contributed, what
            you&apos;ve proven, and how you voted — everything reversible, nothing sellable.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {user ? (
          <section className="border border-line p-6 dark:border-white/12">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-lg font-bold text-ink dark:text-cream">
                  {user.displayName ?? user.email}
                </p>
                <p className="mt-0.5 font-mono text-[0.68rem] text-mut">{user.email}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/85">
                  {VERIFICATION_TEXT[user.verification] ?? VERIFICATION_TEXT.unverified}
                  {user.verificationProgram || user.verificationBatch
                    ? ` · ${[user.verificationProgram, user.verificationBatch].filter(Boolean).join(" · ")}`
                    : ""}
                </p>
                <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-widest text-mut">
                  roles · {user.roles.join(", ") || "student"}
                  {hasRole(user, "admin") ? " · admin access" : ""}
                </p>
              </div>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-pill border border-line px-4 py-2 font-mono text-[0.62rem] uppercase tracking-widest text-mut transition-colors hover:border-signal hover:text-signal dark:border-white/15"
                >
                  Sign out
                </button>
              </form>
            </div>
            <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5 dark:border-white/10">
              <Link
                href="/contribute"
                className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
              >
                Write a review →
              </Link>
              <Link
                href="/verify"
                className="rounded-pill border border-line px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream"
              >
                Prove your campus
              </Link>
            </div>
          </section>
        ) : (
          <section className="border border-dashed border-line p-6 dark:border-white/22">
            <p className="text-sm font-bold text-ink dark:text-cream">You&apos;re not signed in</p>
            <p className="mt-1.5 text-sm leading-relaxed text-mut">
              Profiles live behind accounts so contributions carry real responsibility.
              Sign up in seconds with an email — no verification demanded yet.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/sign-in"
                className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-pill border border-line px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream"
              >
                Create an account
              </Link>
            </div>
          </section>
        )}

        <h2 className="microlabel mt-10 border-b border-line pb-3 dark:border-white/10">
          what a real profile holds
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {HOLDINGS.map(([t, d]) => (
            <div key={t} className="border border-line p-5 dark:border-white/12">
              <p className="text-sm font-bold text-ink dark:text-cream">{t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-mut">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}