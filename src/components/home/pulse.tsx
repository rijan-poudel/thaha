import Link from "next/link";
import { COLLEGE_PULSE_FEATURED } from "@/lib/data/live";
import { getCollege } from "@/lib/data/db";
import { SectionHead, MicroLabel } from "@/components/design/primitives";
import { DeltaBadge } from "@/components/ui/metrics";
import type { CollegePulseItem } from "@/lib/data/types";

const KIND_ICON: Record<CollegePulseItem["kind"], string> = {
  metric: "↑",
  fee: "Rs",
  community: "?",
};

export function CollegePulse() {
  return (
    <section className="bg-forest-depths text-pure-white">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 md:py-24">
        <SectionHead
          index="02"
          label="College pulse"
          title={
            <>
              What changed <span className="note normal-case text-mut">this month</span>
            </>
          }
          note="One interesting recent change per college — the timeline keeps receipts."
          href="/explore"
          linkLabel="Browse all colleges"
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLLEGE_PULSE_FEATURED.map((cp) => {
            // collegeId is an ID, not a slug — getCollegeBySlug returned
            // undefined for all six items and the whole section rendered empty.
            const college = getCollege(cp.collegeId);
            if (!college) return null;
            const delta = cp.delta;
            return (
              <Link
                key={cp.id}
                href={`/college/${college.slug}`}
                className="group flex min-h-[11rem] flex-col justify-between rounded-[24px] border border-onyx-olive bg-forest-depths p-6 transition-colors hover:border-electric-sprout/40"
              >
                <div className="flex items-center justify-between">
                  <MicroLabel className="text-pale-fern">{college.city} · {college.shortName}</MicroLabel>
                  <span className="font-mono text-[0.62rem] tracking-widest text-mut">
                    {college.infoVerified}
                  </span>
                </div>

                <div className="mt-6">
                  <div className="flex items-center gap-2">
                    {delta !== 0 && <DeltaBadge n={delta} />}
                    <span className="font-mono text-sm text-mut" aria-hidden>
                      {KIND_ICON[cp.kind]}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[1.2rem] font-semibold leading-tight text-pure-white transition-colors group-hover:text-electric-sprout">
                    {cp.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-snug text-mut">{cp.detail}</p>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-electric-sprout">
                    {cp.tag}
                  </span>
                  <span className="text-mut transition-transform group-hover:translate-x-1">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}