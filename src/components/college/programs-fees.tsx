import Link from "next/link";
import type { CollegeProgram } from "@/lib/data/types";
import { getProgram } from "@/lib/data/db";
import { TrustBadge } from "@/components/ui/trust";
import { MicroLabel } from "@/components/design/primitives";
import { fmtRs } from "@/lib/utils";

export function ProgramsFees({
  collegeSlug,
  programs,
}: {
  collegeSlug: string;
  programs: CollegeProgram[];
}) {
  return (
    <div className="overflow-hidden border border-line dark:border-white/12">
      {programs.map((cp, idx) => {
        const p = getProgram(cp.programId);
        const latest = cp.fee.history[0];
        const prev = cp.fee.history[1];
        return (
          <div
            key={cp.programId}
            className={idx > 0 ? "border-t border-line dark:border-white/10" : ""}
          >
            <div className="grid gap-6 p-5 md:grid-cols-[1.3fr_0.9fr_0.9fr_auto] md:items-center md:p-6">
              <div>
                <MicroLabel tone="ink" className="mb-1">
                  <span className="text-signal">✳</span> {p?.level} · {p?.stream}
                </MicroLabel>
                <Link
                  href={`/program/${p?.slug ?? "#"}`}
                  className="text-[1.25rem] font-bold leading-tight text-ink transition-colors hover:text-signal dark:text-cream"
                >
                  {p?.name ?? cp.programId}
                </Link>
                <p className="mt-1 text-sm leading-snug text-mut">
                  {p?.longName}. {cp.notes}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.62rem] tracking-wide text-mut">
                  <span>{cp.intakes.join(", ")} intake</span>
                  <span>{cp.schedule}</span>
                  <span>{cp.internshipCount}</span>
                  <span>{cp.semesterSystem ? "semester system" : "annual system"}</span>
                  <span>{cp.seats} seats</span>
                </div>
              </div>

              <div>
                <p className="microlabel mb-2">Tuition / year</p>
                <p className="text-[1.35rem] font-extrabold tabular text-ink dark:text-cream">
                  {cp.fee.perYear}
                </p>
                {cp.fee.range && (
                  <p className="font-mono text-[0.62rem] tracking-wide text-mut">
                    total {fmtRs(cp.fee.range[0])}–{fmtRs(cp.fee.range[1])}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {cp.fee.covers.slice(0, 3).map((c) => (
                    <span
                      key={c}
                      className="rounded-pill border border-line px-2 py-0.5 font-mono text-[0.58rem] text-mut dark:border-white/15"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="microlabel mb-2">Fee history</p>
                <div className="space-y-1 font-mono text-[0.68rem] tabular">
                  {latest && (
                    <div className="flex justify-between gap-4">
                      <span className="text-ink/75 dark:text-cream/80">{latest.year}</span>
                      <span className="text-ink dark:text-cream">{latest.value}</span>
                    </div>
                  )}
                  {prev && (
                    <div className="flex justify-between gap-4 text-mut">
                      <span>{prev.year}</span>
                      <span>{prev.value}</span>
                    </div>
                  )}
                </div>
                {latest?.change && (
                  <p className="mt-1.5 font-mono text-[0.62rem] tracking-wide text-mut">
                    {latest.change !== "unchanged" ? (
                      <>
                        <span className={latest.change.startsWith("+") ? "text-good" : "text-bad"}>
                          {latest.change}
                        </span>{" "}
                        vs previous
                      </>
                    ) : (
                      <>unchanged</>
                    )}
                  </p>
                )}
                <p className="mt-1 font-mono text-[0.58rem] tracking-wide text-mut">
                  src: {cp.fee.source} · verified {cp.fee.verified}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                <TrustBadge kind="official" />
                <Link
                  href={`/college/${collegeSlug}/reviews?program=${cp.programId}`}
                  className="microlabel text-signal hover:text-ink dark:hover:text-cream"
                >
                  reviews for {p?.name} →
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}