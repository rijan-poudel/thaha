import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollegeBySlug } from "@/lib/data/db";
import { timelineFor, sourcesFor } from "@/lib/data/timeline";
import { Timeline } from "@/components/college/timeline";
import { Sources } from "@/components/college/sources";
import { MicroLabel } from "@/components/design/primitives";
import { socialCard } from "@/lib/site";

export function generateMetadata({ params }: PageProps<"/college/[slug]/timeline">): Promise<Metadata> {
  return params.then(({ slug }) => {
    const c = getCollegeBySlug(slug);
    if (!c) return { title: "History" };
    const path = `/college/${c.slug}/timeline`;
    const blurb = `Every dated, sourced change on the record for ${c.name} — fee notices, announcements, metric shifts. Nothing overwritten.`;
    return {
      title: `${c.name} — full history`,
      description: blurb,
      alternates: { canonical: path },
      openGraph: socialCard(path, `${c.name} — full history`, blurb),
    };
  });
}

export default function TimelinePage({ params }: PageProps<"/college/[slug]/timeline">) {
  return params.then(({ slug }) => <Page slug={slug} />);
}

async function Page({ slug }: { slug: string }) {
  const college = getCollegeBySlug(slug);
  if (!college) notFound();
  const events = timelineFor(college.id);
  const sources = sourcesFor(college.id);

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> ledger of change
          </MicroLabel>
          <h1 className="display-3 mt-2">
            {college.name} <span className="note normal-case text-mut">since we started watching</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Every entry is a dated, sourced event — a fee change, a metric shift, an
            announcement. Nothing is silently overwritten; the history keeps going.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Timeline events={events} />
        <Sources sources={sources} />
        <p className="mt-10 border-t border-line pt-4 font-mono text-[0.62rem] leading-relaxed tracking-wide text-mut dark:border-white/10">
          Demo ledger built from fictional notices. Production entries resolve to
          source URLs, retrieval dates, and confidence scores.{" "}
          <Link href="/ask" className="text-signal hover:underline">ask about a date range →</Link>
        </p>
      </div>
    </main>
  );
}