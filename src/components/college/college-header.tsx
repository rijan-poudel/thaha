import Link from "next/link";
import type { College, University } from "@/lib/data/types";
import { CollegeActions } from "@/components/college/college-actions";
import { MicroLabel, TagChip, Asterisk } from "@/components/design/primitives";
import { TrustBadge } from "@/components/ui/trust";

export function CollegeHeader({
  college,
  university,
  reviewCount,
  verifiedCount,
}: {
  college: College;
  university?: University;
  reviewCount: number;
  verifiedCount: number;
}) {
  return (
    <header className="border-b border-line dark:border-white/10">
      {/* masthead strip */}
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.62rem] tracking-widest text-mut">
            <Link href="/explore" className="hover:text-signal">Explore</Link>
            <span aria-hidden>/</span>
            {university && (
              <>
                <Link href={`/university/${university.slug}`} className="uppercase hover:text-signal">
                  {university.name}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
            <span className="text-ink dark:text-cream">{college.name}</span>
            <span className="ml-auto inline-flex items-center gap-1.5">
              <span className="pulse-dot inline-block size-1.5 rounded-full bg-signal" />
              demo profile
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <MicroLabel tone="signal">verified-affiliate</MicroLabel>
              <TagChip tone="signal">{college.universityId.toUpperCase()}</TagChip>
              <TagChip>{college.city.toLowerCase()}</TagChip>
              <TagChip>{college.kind.join(" / ")}</TagChip>
            </div>

            <h1 className="display-2 mt-4 text-ink dark:text-cream">{college.name}</h1>

            <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-ink/75 dark:text-cream/80">
              {college.blurb}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.68rem] tracking-wide text-mut">
              <span>
                <Asterisk className="mr-1.5" />
                est. {college.established}
              </span>
              <span>established in {college.city}, {college.area}</span>
              <span>
                {college.ownership === "private" ? "private" : "public"} ·{" "}
                {college.type === "affiliated" ? "affiliated" : "constituent"}
              </span>
              <span>
                {reviewCount} reviews · {verifiedCount} verified students
              </span>
            </div>

            <div className="mt-7">
              <CollegeActions slug={college.slug} name={college.name} />
            </div>

            <p className="note mt-5 text-sm">
              “{college.claim}” — that&apos;s the brochure talking. We fact-check it further down.
            </p>
          </div>

          {/* facts ledger */}
          <aside className="w-full max-w-sm border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2 lg:w-80">
            <MicroLabel tone="ink" className="mb-3">The record, so far</MicroLabel>
            <dl className="space-y-0">
              {(Object.entries({
                "Established": String(college.established),
                "Type": college.type,
                "Ownership": college.ownership,
                "Intake": college.admissions.intake,
                "Seats": String(college.admissions.seats),
                "Info verified": college.infoVerified,
                "Info source": college.infoSource ?? college.dataNote,
              }) as [string, string][]).map(([k, v], i, arr) => (
                <div key={k} className={i < arr.length - 1 ? "border-b border-line py-2 dark:border-white/10" : "py-2"}>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-xs text-mut">{k}</dt>
                    <dd className="text-right text-sm font-medium text-ink dark:text-cream">{v}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <p className="mt-3 border-t border-line pt-3 font-mono text-[0.6rem] leading-relaxed tracking-wide text-mut dark:border-white/10">
              {college.infoSource || "Demo record"} — demo values. Verified {college.infoVerified}.
            </p>
          </aside>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <TrustBadge kind="official" />
          <TrustBadge kind="verified" />
          <TrustBadge kind="ai-summary" />
          <TrustBadge kind="community" />
          <span className="microlabel self-center">— all four live on this page, labelled</span>
        </div>
      </div>
    </header>
  );
}