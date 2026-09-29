import type { Metadata } from "next";
import Link from "next/link";
import { GLOBAL_THREADS } from "@/lib/data/threads";
import { COLLEGES } from "@/lib/data/colleges";
import { threadsFor } from "@/lib/data/threads";
import { ThreadList } from "@/components/discussions/thread-list";
import { MicroLabel } from "@/components/design/primitives";
import { TrustBadge } from "@/components/ui/trust";

export const metadata: Metadata = {
  title: "Discussions — the student rooms",
  alternates: { canonical: "/discussions" },
};

export default function DiscussionsPage() {
  const rooms = COLLEGES.map((c) => ({ college: c, count: threadsFor(c.id).length }));

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> student rooms
          </MicroLabel>
          <h1 className="display-3 mt-2">The discussions page</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            One global room, one per college, all of it searchable later. Ask the
            awkward question first — someone else already typoed it out loud.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 dark:border-white/10">
              <h2 className="microlabel">global room · what the whole country is asking</h2>
              <span className="font-mono text-[0.62rem] tracking-wide text-mut">{GLOBAL_THREADS.length} threads</span>
            </div>
            <ThreadList threads={GLOBAL_THREADS} />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <section>
              <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">college rooms</h2>
              <div className="mt-2 space-y-0">
                {rooms.map(({ college, count }) => (
                  <Link
                    key={college.id}
                    href={`/college/${college.slug}/discussions`}
                    className="flex items-center justify-between border-b border-line py-2 text-sm hover:text-signal dark:border-white/6"
                  >
                    <span className="font-medium text-ink/85 dark:text-cream/90">{college.shortName}</span>
                    <span className="font-mono text-[0.6rem] tabular text-mut">{count} open →</span>
                  </Link>
                ))}
              </div>
            </section>
            <section className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
              <p className="text-sm font-bold text-ink dark:text-cream">Why verified matters here</p>
              <p className="mt-1.5 text-sm leading-relaxed text-mut">
                Verification changes how a comment lands.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <TrustBadge kind="verified" />
                <TrustBadge kind="official" />
              </div>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-mut">
                A verified badge means the person proved they&apos;re attached to that
                campus — it never means they&apos;re right.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}