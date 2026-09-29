import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCollegeBySlug,
  getUniversity,
  collegePrograms,
  evidenceSummary,
  evidenceRefMap,
  collegePulse,
  metricsFor,
  wishQuotes,
  reviewStats,
} from "@/lib/data/db";
import { tagsFor } from "@/lib/data/tags";
import { claimsFor } from "@/lib/data/claims";
import { timelineFor } from "@/lib/data/timeline";
import { threadsFor } from "@/lib/data/threads";
import { reviewsFor } from "@/lib/data/reviews";
import { socialCard } from "@/lib/site";

import { CollegeHeader } from "@/components/college/college-header";
import { StickyTabs } from "@/components/college/sticky-tabs";
import { EvidenceBlock } from "@/components/college/evidence";
import { PulseBlock } from "@/components/college/pulse";
import { TagSection } from "@/components/college/tag-section";
import { WishQuotes } from "@/components/college/wish-quotes";
import { RealityCheck } from "@/components/college/reality-check";
import { Timeline } from "@/components/college/timeline";
import { ProgramsFees } from "@/components/college/programs-fees";
import { ReviewFeed } from "@/components/college/review-feed";
import { AskCard, VerifyCard, TagAside } from "@/components/college/sidebar";
import { SectionHead } from "@/components/design/primitives";

export function generateMetadata({ params }: PageProps<"/college/[slug]">): Promise<Metadata> {
  return params.then(({ slug }) => {
    const college = getCollegeBySlug(slug);
    if (!college) return {};
    const path = `/college/${college.slug}`;
    return {
      title: `${college.name} — what students actually say`,
      description: `Student reviews, program-level data, pulse metrics, and evidence-backed summaries for ${college.name} on thaha.`,
      alternates: { canonical: path },
      openGraph: socialCard(
        path,
        `${college.name} — thaha`,
        college.blurb,
      ),
    };
  });
}

export default function CollegePage({ params }: PageProps<"/college/[slug]">) {
  return params.then(({ slug }) => <Page slug={slug} />);
}

async function Page({ slug }: { slug: string }) {
  const college = getCollegeBySlug(slug);
  if (!college) notFound();

  const university = getUniversity(college.universityId);
  const programs = collegePrograms(college.id);
  const metrics = metricsFor(college.id);
  const pulse = collegePulse(college.id);
  const summary = evidenceSummary(college.id);
  const tags = tagsFor(college.id);
  const claims = claimsFor(college.id);
  const timeline = timelineFor(college.id);
  const reviews = reviewsFor(college.id);
  const threads = threadsFor(college.id);
  const quotes = wishQuotes(college.id);
  const stats = reviewStats(college.id);

  return (
    <main>
      <CollegeHeader
        college={college}
        university={university}
        reviewCount={stats.total}
        verifiedCount={stats.verified}
      />
      <StickyTabs />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-12 pt-10 lg:grid-cols-[1fr_19rem] lg:pt-14">
          {/* ---------- main column ---------- */}
          <div className="min-w-0 space-y-16">
            <section id="summary" className="scroll-mt-28">
              <SectionHead index="01" label="Evidence summary" title="What this campus is actually like" note="Ground truth first — generated only from the evidence below it." />
              <div className="mt-6">
                <EvidenceBlock summary={summary} refLinks={evidenceRefMap(summary)} />
              </div>
            </section>

            <section id="pulse" className="scroll-mt-28">
              <SectionHead index="02" label="College pulse" title="Scores, not a verdict" note="Eight signals, each with its own sample. No star rating pretending to mean everything." />
              <div className="mt-6">
                <PulseBlock pulse={pulse} responseBase={metrics.responseBase} updated={metrics.updated} />
              </div>
            </section>

            <section id="saying" className="scroll-mt-28">
              <SectionHead index="03" label="The record" title="What students keep saying" note="Auto-extracted from reviews and threads — every tag drills into its evidence." />
              <div className="mt-6">
                <TagSection tags={tags} collegeSlug={college.slug} />
              </div>
            </section>

            <section id="wish" className="scroll-mt-28">
              <SectionHead index="04" label="Honesty corner" title="What I wish I knew before joining" note="No testimonials here — just notes to the person who hasn't enrolled yet." />
              <div className="mt-8">
                <WishQuotes quotes={quotes} />
              </div>
            </section>

            <section id="reality" className="scroll-mt-28">
              <SectionHead index="05" label="Reality check" title="Brochure vs. actual experience" note="The claim next to the evidence. Nobody gets called a liar — the gap just talks." />
              <div className="mt-6">
                <RealityCheck claims={claims} />
              </div>
            </section>

            <section id="timeline" className="scroll-mt-28">
              <SectionHead index="06" label="History" title="How this college has been changing" note="Is it getting better, getting worse, or rearranging?" href={`/college/${college.slug}/timeline`} linkLabel="Full history" />
              <div className="mt-8">
                <Timeline events={timeline.slice(0, 5)} />
              </div>
            </section>

            <section id="programs" className="scroll-mt-28">
              <SectionHead index="07" label="Programs & fees" title="One college, many realities" note="A CSIT student and a BBA student at the same address can be living in different colleges." />
              <div className="mt-6">
                <ProgramsFees collegeSlug={college.slug} programs={programs} />
              </div>
            </section>

            <section id="reviews" className="scroll-mt-28">
              <SectionHead index="08" label="Reviews" title="In their words" note="Structured backbones, human margins." href={`/college/${college.slug}/reviews`} linkLabel={`All ${stats.total} ${stats.total === 1 ? "review" : "reviews"}`} />
              <div className="mt-6">
                <ReviewFeed reviews={reviews} collegeSlug={college.slug} compact />
              </div>
            </section>

            <section id="discuss" className="scroll-mt-28">
              <SectionHead index="09" label="Community" title="The room attached to this college" note="Attendance, fees, teachers, Saturdays — ask the people inside." href={`/college/${college.slug}/discussions`} linkLabel="Open the room" />
              <div className="mt-6">
                <AskCard college={college.shortName} collegeSlug={college.slug} threads={threads} />
              </div>
            </section>
          </div>

          {/* ---------- right rail ---------- */}
          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            <TagAside tags={tags} collegeSlug={college.slug} />
            <VerifyCard />
            <div className="border-t border-line pt-4 font-mono text-[0.6rem] leading-relaxed tracking-wide text-mut dark:border-white/10">
              <p>demo dataset — institutions, reviewers, and figures are fictional.</p>
              <p className="mt-1.5">never treat as verification for a real enrolment decision.</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}