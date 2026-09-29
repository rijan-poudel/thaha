import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollegeBySlug, getProgram, collegePrograms, reviewsFor, reviewStats, metricsFor } from "@/lib/data/db";
import { getRealReviews, getRealMetrics, getRealStats } from "@/lib/data/reviews-service";
import { getDataSource } from "@/lib/env";
import { DIMENSIONS } from "@/lib/data/dimensions";
import { ReviewCard } from "@/components/college/review-feed";
import { MicroLabel, Asterisk } from "@/components/design/primitives";
import { socialCard } from "@/lib/site";

const dimLabel = (id: string) => DIMENSIONS.find((d) => d.id === id)?.label ?? id;

export function generateMetadata({ params }: PageProps<"/college/[slug]/reviews">): Promise<Metadata> {
  return params.then(({ slug }) => {
    const c = getCollegeBySlug(slug);
    if (!c) return { title: "Reviews" };
    const path = `/college/${c.slug}/reviews`;
    const blurb = `Verified student reviews for ${c.name}, dimension by dimension, with every claim linked to the review behind it.`;
    return {
      title: `${c.name} — student reviews`,
      description: blurb,
      alternates: { canonical: path },
      openGraph: socialCard(path, `${c.name} — student reviews`, blurb),
    };
  });
}

async function ReviewsPage({
  params,
  searchParams,
}: PageProps<"/college/[slug]/reviews">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const college = getCollegeBySlug(slug);
  if (!college) notFound();

  const programId = typeof sp.program === "string" ? sp.program : undefined;
  const seedMode = getDataSource() === "seed";
  const [reviews, stats, metrics] = seedMode
    ? [reviewsFor(college.id), reviewStats(college.id), metricsFor(college.id)]
    : await Promise.all([getRealReviews(college.id), getRealStats(college.id), getRealMetrics(college.id)]);
  const programOptions = collegePrograms(college.id);
  const filtered = programId ? reviews.filter((r) => r.programId === programId) : reviews;

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <MicroLabel tone="signal">
            <Asterisk className="mr-1.5" /> real reviews · community file
          </MicroLabel>
          <h1 className="display-3 mt-2">
            {college.name} <span className="note normal-case text-mut">in their words</span>
          </h1>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.66rem] tracking-wide text-mut">
            <span>{stats.total} confirmed on file</span>
            <span>· {stats.verified} verified</span>
            <span>· {stats.community} community</span>
            <span>· {metrics?.responseBase ?? 0} responses feeding metrics</span>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/70 dark:text-cream/80">
            These are live submissions from signed-in students, held to the moderation
            queue. Demo content on the college page is separate and never counted here.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {metrics && metrics.scores.length > 0 && (
          <div className="mb-8">
            <div className="mb-2 font-mono text-[0.62rem] uppercase tracking-widest text-mut">
              real pulse · derived from stored answers, updated on publish
            </div>
            <div className="grid gap-px bg-line sm:grid-cols-2 dark:bg-white/10">
              {metrics.scores.map((s) => (
                <div key={s.dimensionId} className="flex items-center justify-between gap-4 bg-paper px-4 py-3 dark:bg-night">
                  <span className="text-sm text-ink/85 dark:text-cream/85">{dimLabel(s.dimensionId)}</span>
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs tabular text-mut">{s.count === 1 ? "1 said" : `${s.count} said`}</span>
                    <span className="font-mono text-sm font-semibold tabular text-ink dark:text-cream">{s.score}/100</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 dark:border-white/10">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/college/${college.slug}/reviews`}
              className={programId ? "rounded-pill border border-line px-3 py-1 text-xs text-mut hover:text-ink dark:border-white/15" : "rounded-pill border border-ink bg-ink px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-paper dark:border-cream dark:bg-cream dark:text-night"}
            >
              All
            </Link>
            {programOptions.map((cp) => {
              const p = getProgram(cp.programId);
              const active = programId === cp.programId;
              return (
                <Link
                  key={cp.programId}
                  href={`/college/${college.slug}/reviews?program=${cp.programId}`}
                  className={
                    active
                      ? "rounded-pill border border-ink bg-ink px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-paper dark:border-cream dark:bg-cream dark:text-night"
                      : "rounded-pill border border-line px-3 py-1 text-xs text-mut hover:text-ink dark:border-white/15"
                  }
                >
                  {p?.name}
                </Link>
              );
            })}
          </div>
        </div>

        {filtered.length ? (
          filtered.map((r) => (
            <div key={r.id} className="mb-6">
              <ReviewCard review={r} collegeSlug={college.slug} />
            </div>
          ))
        ) : (
          <div className="rounded-sm border border-dashed border-line p-8 text-center dark:border-white/22">
            <p className="text-sm font-bold text-ink dark:text-cream">
              No community reviews for {programId ? "this program" : "this college"} yet.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-mut">
              The first review sets the baseline. Demo figures on the college page are
              fictional and stay out of these numbers by design.
            </p>
            <Link
              href="/contribute"
              className="mt-5 inline-block rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
            >
              Write the first review →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default ReviewsPage;