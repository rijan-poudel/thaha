import type { Metadata } from "next";
import Link from "next/link";
import { getCollege, collegePulse, metricsFor, collegePrograms, getUniversity, getProgram } from "@/lib/data/db";
import { COLLEGES } from "@/lib/data/colleges";
import { PROGRAMS } from "@/lib/data/programs";
import { CompareSelector } from "@/components/compare/compare-selector";
import { MicroLabel, VDivider } from "@/components/design/primitives";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Compare — side by side, not a verdict",
  description:
    "Put two or three colleges side by side on the same metrics, the same scale, and the same evidence treatment. A difference-revealer, not a winner-picker.",
  alternates: { canonical: "/compare" },
  robots: { index: false, follow: true },
};

const MAX_COMPARE = 4;

function prettyProgram(pid: string) {
  return getProgram(pid)?.name ?? pid.toUpperCase();
}

/**
 * Accepts ids or slugs, drops unknowns, de-duplicates, and caps the width.
 * The cap matters: it is enforced here as well as in the client selector,
 * because a URL is user input and a 40-column table is not a design.
 */
function resolveIds(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const token of raw.split(",").map((s) => s.trim()).filter(Boolean)) {
    const college = COLLEGES.find((c) => c.slug === token || c.id === token);
    if (!college || seen.has(college.id)) continue;
    seen.add(college.id);
    out.push(college.id);
    if (out.length >= MAX_COMPARE) break;
  }
  return out;
}

const YEARS_BY_PROGRAM = new Map(PROGRAMS.map((p) => [p.id, p.years ?? 4]));

/**
 * Blended annual tuition, averaged across the programs a college actually
 * offers. `fee.range` is the whole-course cost, so it is divided by the
 * program's duration before averaging — otherwise a 4-year engineering degree
 * gets compared against an annual figure and everything is off by 4x.
 * Returns null when the college has no fee on file; the row then reads "—"
 * rather than inventing a number.
 */
function blendedAnnualTuition(id: string): number | null {
  const cps = collegePrograms(id).filter((cp) => cp.fee.range);
  if (!cps.length) return null;
  const perYear = cps.map((cp) => {
    const [lo, hi] = cp.fee.range!;
    const years = YEARS_BY_PROGRAM.get(cp.programId) ?? 4;
    return (lo + hi) / 2 / years;
  });
  return Math.round(perYear.reduce((a, b) => a + b, 0) / perYear.length);
}

function trend(id: string): number {
  const m = metricsFor(id);
  if (!m.scores.length) return 0;
  return Math.round(m.scores.reduce((a, s) => a + s.trend, 0) / m.scores.length);
}

function rupees(n: number | null): string {
  if (n == null) return "—";
  if (n >= 100_000) return `Rs ${(n / 100_000).toFixed(1)} lakh`;
  return `Rs ${Math.round(n / 1000)}k`;
}

async function ComparePage({ searchParams }: PageProps<"/compare">) {
  const sp = await searchParams;
  const raw = typeof sp.colleges === "string" ? sp.colleges : "";
  const requested = resolveIds(raw);
  const colleges = requested.map(getCollege).filter((c): c is NonNullable<typeof c> => Boolean(c));

  const chosen = colleges.length >= 2 ? colleges : COLLEGES.slice(0, 2);
  const usingDefault = colleges.length < 2;

  type C = (typeof chosen)[number];
  const rows: { label: string; fn: (c: C) => string }[] = [
    { label: "Type", fn: (c) => c.kind.join(" / ") },
    { label: "Ownership", fn: (c) => c.ownership },
    { label: "University", fn: (c) => getUniversity(c.universityId)?.shortName ?? c.universityId.toUpperCase() },
    { label: "Established", fn: (c) => String(c.established) },
    { label: "Intake seats", fn: (c) => c.admissions.seats.toLocaleString("en-IN") },
    { label: "Blended tuition / yr", fn: (c) => rupees(blendedAnnualTuition(c.id)) },
    { label: "28-day trend", fn: (c) => signedTrend(c.id) },
  ];

  const feePrograms = [...new Set(chosen.flatMap((c) => collegePrograms(c.id).map((cp) => cp.programId)))];
  const fees: Record<string, (string | null)[]> = {};
  for (const pid of feePrograms) {
    fees[pid] = chosen.map((c) => collegePrograms(c.id).find((cp) => cp.programId === pid)?.fee.perYear ?? null);
  }

  // The dimension set is the union across every chosen college, so a signal one
  // college reports and another doesn't still gets a row — with a real "—".
  const dimOrder: { id: string; label: string }[] = [];
  const dimValues = new Map<string, (number | null)[]>();
  for (const c of chosen) {
    for (const p of collegePulse(c.id)) {
      if (!dimValues.has(p.id)) {
        dimValues.set(p.id, chosen.map(() => null));
        dimOrder.push({ id: p.id, label: p.label });
      }
    }
  }
  for (const c of chosen) {
    for (const p of collegePulse(c.id)) {
      const arr = dimValues.get(p.id)!;
      arr[chosen.indexOf(c)] = p.score;
    }
  }

  // Column count is derived, never hardcoded: a 2-col compare used to render a
  // phantom empty third column in all three tables.
  const cols = chosen.length;
  const gridCols = { gridTemplateColumns: `auto repeat(${cols}, minmax(0, 1fr))` };

  return (
    <main>
      <div className="border-b border-line dark:border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <MicroLabel tone="signal">
                <span aria-hidden className="mr-1.5">✳</span> compare
              </MicroLabel>
              <h1 className="display-3 mt-2">Side by side, never a verdict</h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
                Same metric, same scale, same source treatment — across colleges.
                The only score here belongs to you.
              </p>
            </div>
            <div className="flex items-center gap-4 font-mono text-[0.62rem] tracking-wide text-mut">
              <span className="flex items-center gap-1.5">
                <VDivider /> {cols} in the ring
              </span>
              <a
                href={absoluteUrl(`/compare?colleges=${chosen.map((c) => c.id).join(",")}`)}
                className="underline decoration-dotted underline-offset-4 hover:text-signal"
              >
                copy this link
              </a>
            </div>
          </div>

          {usingDefault && (
            <p className="mt-6 border-l-2 border-signal bg-surface px-4 py-3 text-sm text-ink/80 dark:bg-night-2 dark:text-cream/85">
              Pick at least two colleges to compare — showing a default pair for now.
            </p>
          )}

          <div className="mt-8">
            <CompareSelector colleges={chosen} all={COLLEGES} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <section>
          <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">
            snapshot · the essentials
          </h2>
          <div
            className="snapx overflow-x-auto border-b border-line dark:border-white/10"
          >
            <div className="min-w-[32rem]" style={gridCols}>
              <div className="py-3" />
              {chosen.map((c) => (
                <div key={c.id} className="px-3 py-3">
                  <Link href={`/college/${c.slug}`} className="text-sm font-bold text-ink hover:text-signal dark:text-cream">
                    {c.shortName}
                  </Link>
                  <p className="font-mono text-[0.58rem] tracking-wide text-mut">{c.city}</p>
                </div>
              ))}

              {rows.map((row) => (
                <div key={row.label} className="col-span-full grid contents">
                  <div className="border-t border-line py-2.5 pr-3 text-[0.72rem] text-mut dark:border-white/10">
                    {row.label}
                  </div>
                  {chosen.map((c) => (
                    <div
                      key={c.id}
                      className="border-t border-line px-3 py-2.5 text-sm font-medium text-ink dark:border-white/10 dark:text-cream"
                    >
                      {row.fn(c)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">
            pulse · the eight signals, same scale
          </h2>
          <div className="snapx overflow-x-auto border-b border-line dark:border-white/10">
            <div className="min-w-[32rem]" style={gridCols}>
              <div className="py-3" />
              {chosen.map((c) => (
                <div key={c.id} className="px-3 py-3 text-center">
                  <span className="inline-block text-2xl font-bold text-ink dark:text-cream">
                    {collegePulse(c.id).length}
                  </span>
                  <p className="mt-1 font-mono text-[0.58rem] leading-tight tracking-wide text-mut">
                    signals on file
                  </p>
                </div>
              ))}
              {dimOrder.map(({ id, label }) => {
                const values = dimValues.get(id)!;
                return (
                  <div key={id} className="col-span-full grid contents">
                    <div className="border-t border-line py-2.5 pr-3 text-[0.72rem] text-mut dark:border-white/10">
                      {label}
                    </div>
                    {values.map((v, i) => (
                      <div key={i} className="border-t border-line px-3 py-2.5 dark:border-white/10">
                        <div
                          className={
                            v == null
                              ? "text-mut"
                              : v >= 70
                                ? "font-semibold text-good"
                                : v >= 45
                                  ? "font-medium text-mixed"
                                  : "font-semibold text-bad"
                          }
                        >
                          {v == null ? "—" : v}
                        </div>
                        {v != null && (
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-sm bg-line dark:bg-white/10">
                            <div
                              className={v >= 70 ? "h-full bg-good" : v >= 45 ? "h-full bg-mixed" : "h-full bg-bad"}
                              style={{ width: `${v}%` }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-3 font-mono text-[0.6rem] tracking-wide text-mut">
            each signal is the mean of related dimensions · a dash means this college has no record on that
            signal — not a zero · sample sizes differ, so always read the profile before trusting one number
          </p>
        </section>

        <section className="mt-12">
          <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">
            fees · program by program
          </h2>
          {feePrograms.length ? (
            <>
              <div className="snapx overflow-x-auto border-b border-line dark:border-white/10">
                <div className="min-w-[32rem]" style={gridCols}>
                  <div className="py-3" />
                  {chosen.map((c) => (
                    <div key={c.id} className="px-3 py-3">
                      <span className="text-sm font-bold text-ink dark:text-cream">{c.shortName}</span>
                    </div>
                  ))}
                  {feePrograms.map((pid) => (
                    <div key={pid} className="col-span-full grid contents">
                      <div className="border-t border-line py-2.5 pr-3 text-[0.72rem] text-mut dark:border-white/10">
                        {prettyProgram(pid)}
                      </div>
                      {fees[pid].map((v, i) => (
                        <div
                          key={i}
                          className="border-t border-line px-3 py-2.5 tabular text-sm text-ink dark:border-white/10 dark:text-cream"
                        >
                          {v ?? "—"}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-3 font-mono text-[0.6rem] tracking-wide text-mut">
                per-year tuition on file · always confirm against the latest notice — the ledger edits over time
              </p>
            </>
          ) : (
            <p className="border-b border-line py-6 text-sm text-mut dark:border-white/10">
              No programs on file for this selection.
            </p>
          )}
        </section>

        <section className="mt-12">
          <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">the gaps</h2>
          <p className="lead mt-5 max-w-2xl text-[1.3rem] leading-snug text-ink dark:text-cream">
            The differences read louder than any single score. Read{" "}
            {chosen.map((c, i) => (
              <span key={c.id}>
                {i > 0 && (i === chosen.length - 1 ? " and " : ", ")}
                {c.shortName}
              </span>
            ))}{" "}
            side by side — the same question, answered by two different student bodies.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {chosen.map((c) => (
              <Link
                key={c.id}
                href={`/college/${c.slug}`}
                className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
              >
                Open {c.shortName} →
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function signedTrend(id: string): string {
  const t = trend(id);
  if (!t) return "flat";
  return `${t > 0 ? "+" : "−"}${Math.abs(t)}`;
}

export default ComparePage;
