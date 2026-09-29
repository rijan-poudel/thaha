import type { Metadata } from "next";
import Link from "next/link";
import { COLLEGES } from "@/lib/data/colleges";
import { getEnv } from "@/lib/env";
import { getSessionUser } from "@/lib/auth/session";
import { ContributeStepFlow } from "@/components/contribute/contribute-step-flow";
import { MicroLabel, LeaderRow } from "@/components/design/primitives";

export const metadata: Metadata = {
  title: "Contribute · Spill the Campus Tea",
  description: "Drop your unfiltered college review with interactive vibe sliders, badges, and honest wish-quotes.",
  robots: { index: false, follow: true },
};

export default async function ContributePage() {
  const user = await getSessionUser();
  const isSeed = getEnv().DATA_SOURCE === "seed";

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MicroLabel tone="signal">
              <span aria-hidden className="mr-1.5">✳</span> Student Intelligence Dispatch
            </MicroLabel>
            {isSeed && (
              <span className="stamp-badge border-good text-good">
                ⚡ Instant Preview &amp; Demo Active
              </span>
            )}
          </div>
          <h1 className="display-2 mt-2">
            Spill the tea. <span className="text-signal">Keep it real.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink/80 dark:text-cream/80">
            Tell future students what brochures hide. Score the real dimensions, slap on campus badges, and drop the one piece of advice you wish you knew on day one.
          </p>

          <div className="mt-6 grid max-w-3xl gap-x-10 gap-y-2 sm:grid-cols-3">
            <LeaderRow strong label="Campuses on file" value={String(COLLEGES.length)} />
            <LeaderRow strong label="Integrity" value="zero paid rankings" />
            <LeaderRow strong label="Your voice" value="unfiltered &amp; cited" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {!user && !isSeed ? (
          <div className="rounded-md border border-dashed border-line p-6 dark:border-white/20">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-base font-bold text-ink dark:text-cream">
                  Sign in to file a verified review
                </p>
                <p className="mt-1 text-sm text-mut">
                  Reviews are tied to your student profile so peers can see verified status.
                </p>
              </div>
              <Link
                href="/sign-in"
                className="rounded-pill bg-ink px-5 py-2 font-mono text-xs uppercase tracking-widest text-paper hover:bg-signal dark:bg-cream dark:text-night"
              >
                Sign In
              </Link>
            </div>
          </div>
        ) : (
          <ContributeStepFlow />
        )}

        <div className="mt-14 grid gap-5 border-t border-line pt-8 sm:grid-cols-3 dark:border-white/10">
          {[
            {
              icon: "🔍",
              t: "Structured Search Citations",
              d: "Every dimension you score connects to search tags so students find what actually matters.",
            },
            {
              icon: "🛡️",
              t: "Zero Consultancy Corruption",
              d: "Colleges cannot pay to erase your review or buy fake 5-star badges. Disagreement survives.",
            },
            {
              icon: "⚡",
              t: "Verified Weight",
              d: "Connect your student credentials anytime to earn the verified student stamp on your review.",
            },
          ].map((x) => (
            <div key={x.t} className="rounded-md border border-line/60 bg-surface/50 p-4 dark:border-white/5 dark:bg-night-2/50">
              <span className="text-xl" aria-hidden>{x.icon}</span>
              <p className="mt-2 text-sm font-bold text-ink dark:text-cream">{x.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-mut">{x.d}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}