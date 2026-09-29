import Link from "next/link";
import type { Review } from "@/lib/data/types";
import { getProgram } from "@/lib/data/db";
import { HelpVote } from "@/components/ui/help-vote";
import { TrustBadge } from "@/components/ui/trust";

function DimTicks({ review }: { review: Review }) {
  const entries = Object.entries(review.dimensions).slice(0, 6);
  return (
    <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3">
      {entries.map(([dim, val]) => (
        <div key={dim} className="flex items-center justify-between gap-2 text-[0.68rem]">
          <span className="truncate text-mut">{pretty(dim)}</span>
          <span className={val >= 70 ? "font-semibold text-good" : val >= 45 ? "text-mixed" : "font-semibold text-bad"}>
            {val}
          </span>
        </div>
      ))}
    </div>
  );
}

const PRETTY: Record<string, string> = {
  labs: "Labs", wifi: "Wi-Fi", teacherAttendance: "Teacher attendance",
  teacherClarity: "Clarity", assignmentFeedback: "Feedback",
  practicalLearning: "Practical", studentPolitics: "Politics",
  adminResponsiveness: "Admin", placementAssistance: "Placement",
  clubs: "Clubs", socialEnvironment: "Social", safety: "Safety",
  classCancellations: "Cancellations", academicPressure: "Pressure",
  washrooms: "Washrooms", feeTransparency: "Fee clarity",
  internshipSupport: "Internships", internships: "Internships",
  value: "Value", networking: "Networking", facilities: "Facilities",
  careerCounseling: "Career help", clinicalPlacements: "Clinical",
  fieldWork: "Field work", teacherApproach: "Approachable",
  resultDelays: "Results", learning: "Learning", careerSupport: "Career",
  gym: "Gym", equipment: "Equipment",
};
function pretty(dim: string) {
  return PRETTY[dim] ?? dim.replace(/([A-Z])/g, " $1").toLowerCase();
}

export function ReviewCard({
  review,
  condensed = false,
}: {
  review: Review;
  collegeSlug?: string;
  condensed?: boolean;
}) {
  const program = getProgram(review.programId);
  return (
    <article
      id={review.id}
      className="flex scroll-mt-28 flex-col border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full border border-line bg-paper font-mono text-[0.62rem] font-bold uppercase tracking-widest text-ink dark:border-white/20 dark:bg-night-3 dark:text-cream">
            {review.reviewer.slice(0, 2)}
          </span>
          <div>
            <p className="text-sm font-semibold text-ink dark:text-cream">{review.reviewer}</p>
            <p className="font-mono text-[0.62rem] tracking-wide text-mut">
              {program?.name} · {review.batch} · paid {review.paidFees}
            </p>
          </div>
        </div>
        <TrustBadge kind={review.reviewerTier === "verified-alumni" || review.reviewerTier === "verified-current" ? "verified" : "community"} />
      </div>

      {!condensed && (review.text || review.wishIKnew) && (
        <div className="mt-4 space-y-3 text-[0.95rem] leading-relaxed text-ink/85 dark:text-cream/85">
          {review.text && <p>{review.text}</p>}
          {review.wishIKnew && review.wishIKnew !== "—" && (
            <p className="border-l-2 border-signal/60 pl-3 italic text-mut">
              <span className="microlabel mb-1 block text-signal not-italic">wish I knew before joining</span>
              {review.wishIKnew}
            </p>
          )}
        </div>
      )}

      <DimTicks review={review} />

      <div className="mt-auto flex items-center justify-between border-t border-line pt-3.5 dark:border-white/10">
        <div className="flex items-center gap-2.5 font-mono text-[0.62rem] tracking-wide text-mut">
          <span>{review.date}</span>
          {review.verifiedNote && <span>· {review.verifiedNote}</span>}
          <span>· overall value {review.overallValue}/100</span>
        </div>
        <HelpVote initial={review.helpful} />
      </div>
    </article>
  );
}

export function ReviewFeed({
  reviews,
  collegeSlug,
  compact = false,
}: {
  reviews: Review[];
  collegeSlug?: string;
  compact?: boolean;
}) {
  const shown = compact ? reviews.slice(0, 2) : reviews;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {shown.map((r) => (
        <ReviewCard
          key={r.id}
          review={r}
          collegeSlug={collegeSlug}
          condensed={compact && reviews.length > 1}
        />
      ))}
      {compact && reviews.length > 2 && (
        <Link
          href={`/college/${collegeSlug}/reviews`}
          className="flex min-h-[4rem] items-center justify-center gap-2 border border-line text-sm font-medium text-ink/70 transition-colors hover:border-signal hover:text-signal dark:border-white/12 dark:text-cream/75"
        >
          Show all {reviews.length} reviews →
        </Link>
      )}
    </div>
  );
}