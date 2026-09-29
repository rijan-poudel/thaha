import type { Metadata } from "next";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { VerifyForm } from "@/components/verify/verify-form";
import { MicroLabel, Asterisk } from "@/components/design/primitives";

export const metadata: Metadata = { title: "Get verified", robots: { index: false, follow: true } };

export default async function VerifyPage() {
  const user = await getSessionUser();

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <Asterisk className="mr-1.5" /> verification
          </MicroLabel>
          <h1 className="display-2 mt-2">Prove your campus, once</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            A badge means the voice behind a review is a current student or alumni.
            Proof is private; the badge is public.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        {user ? (
          <VerifyForm />
        ) : (
          <div className="rounded-sm border border-dashed border-line p-6 dark:border-white/22">
            <p className="text-sm font-bold text-ink dark:text-cream">Verification needs an account</p>
            <p className="mt-1.5 text-sm leading-relaxed text-mut">
              Badges bind to your profile so they can&apos;t be rented or sold. Sign in
              to start the request.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/sign-in"
                className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
              >
                Sign in
              </Link>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            { t: "Private evidence", d: "A moderator checks your proof; it never renders on a page." },
            { t: "Audited decisions", d: "Approvals and rejections are logged with the operator." },
            { t: "Reversible", d: "Expired or recalled badges stop circulating immediately." },
            { t: "Never sold", d: "Verification is identity, not a data product." },
          ].map((x) => (
            <div key={x.t} className="border-t border-line pt-3 dark:border-white/10">
              <p className="text-sm font-bold text-ink dark:text-cream">{x.t}</p>
              <p className="mt-1 text-[0.82rem] leading-relaxed text-mut">{x.d}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}