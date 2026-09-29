import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MicroLabel, Asterisk } from "@/components/design/primitives";

export const metadata: Metadata = {
  title: "Review sent",
  robots: { index: false, follow: false },
};

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const reviewId = typeof sp.review === "string" ? sp.review : typeof sp.college === "string" ? sp.college : "";
  if (!reviewId) notFound();

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6">
          <MicroLabel tone="signal" className="justify-center">
            <Asterisk className="mr-1.5" /> review filed
          </MicroLabel>
          <h1 className="display-2 mt-3">Your review is in — pending moderation</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            It now sits in the queue as a <b>pending</b> submission. Nothing moves a
            metric until a moderator publishes it, and publishing is logged. When it
            clears, it starts shaping the pulse.
          </p>

          <div className="mx-auto mt-8 max-w-md border border-dashed border-line p-6 text-left dark:border-white/22">
            <p className="font-mono text-[0.62rem] uppercase tracking-widest text-mut">Why the wait</p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/85 dark:text-cream/85">
              <li>· Dimensions are checked against the college&apos;s actual program list.</li>
              <li>· Libel and hate stay in the queue; disagreement survives.</li>
              <li>· Every publish/reject is audited, by whom, when.</li>
              <li>· Demo data is never mixed into your review&apos;s metric.</li>
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contribute"
              className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
            >
              Write another →
            </Link>
            <Link
              href="/profile"
              className="rounded-pill border border-line px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream"
            >
              View your profile
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}