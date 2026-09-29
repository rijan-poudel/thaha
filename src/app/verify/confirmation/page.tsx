import type { Metadata } from "next";
import Link from "next/link";
import { MicroLabel, Asterisk } from "@/components/design/primitives";

export const metadata: Metadata = {
  title: "Verification filed",
  robots: { index: false, follow: false },
};

export default function VerifyConfirmationPage() {
  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
          <MicroLabel tone="signal" className="justify-center">
            <Asterisk className="mr-1.5" /> badge requested
          </MicroLabel>
          <h1 className="display-2 mt-3">Verification filed</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            A moderator will check your proof against the program list. You&apos;ll see
            the new badge (or a reason) in your profile. Until then, your reviews keep
            their current weight.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/profile"
              className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
            >
              Back to profile
            </Link>
            <Link
              href="/contribute"
              className="rounded-pill border border-line px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream"
            >
              Write a review
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}