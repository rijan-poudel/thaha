import type { Metadata } from "next";
import Link from "next/link";
import { collegesOfUniversity, collegesOfProgram, collegePulse, programCoverage, getProgram } from "@/lib/data/db";
import { COLLEGES } from "@/lib/data/colleges";
import { UNIVERSITIES } from "@/lib/data/universities";
import { PROGRAMS } from "@/lib/data/programs";
import { MicroLabel, SectionHead } from "@/components/design/primitives";
import { cityOf } from "./cities";

export const metadata: Metadata = {
  title: "Explore every college",
  description:
    "Browse every college in the thaha directory by city, program and university — with fees, pulse signals and review counts on the record.",
  alternates: { canonical: "/explore" },
};

const CITY_GROUPS = [
  { id: "kathmandu", label: "Kathmandu Valley", cities: ["Kathmandu", "Lalitpur", "Bhaktapur"] },
  { id: "pokhara", label: "Pokhara", cities: ["Pokhara"] },
  { id: "butwal", label: "Butwal", cities: ["Butwal"] },
  { id: "dharan", label: "Dharan", cities: ["Dharan"] },
  { id: "birgunj", label: "Birgunj", cities: ["Birgunj"] },
  { id: "surkhet", label: "Surkhet", cities: ["Surkhet"] },
];

async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const sp = await searchParams;
  // Query params are user input. An unknown value used to short-circuit the
  // `&&` chain to `undefined` and filter out every college, so a hand-edited
  // or stale link silently produced an empty directory. Resolve each value
  // against the catalog and drop it when it matches nothing.
  const rawCity = typeof sp.city === "string" ? sp.city : "";
  const rawProgram = typeof sp.program === "string" ? sp.program : "";
  const city = CITY_GROUPS.some((g) => g.id === rawCity) ? rawCity : "";
  const program = PROGRAMS.some((p) => p.id === rawProgram || p.slug === rawProgram) ? rawProgram : "";
  const badCity = Boolean(rawCity) && !city;
  const badProgram = Boolean(rawProgram) && !program;

  const cityGroup = CITY_GROUPS.find((g) => g.id === city);
  const programCollegeIds = program ? new Set(collegesOfProgram(program).map((c) => c.id)) : null;

  const visible = COLLEGES.filter(
    (c) =>
      (!cityGroup || cityGroup.cities.includes(c.city)) &&
      (!programCollegeIds || programCollegeIds.has(c.id)),
  );

  const programName = program ? getProgram(program)?.name : null;

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> the directory
          </MicroLabel>
          <h1 className="display-3 mt-2">Every college, on file</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            The demo record holds <b>{COLLEGES.length} colleges</b> across{" "}
            {UNIVERSITIES.length} universities and {PROGRAMS.length} programs. Filter
            the way you&apos;d actually narrow it down.
          </p>

          <nav aria-label="Filter by region" className="mt-6 flex flex-wrap items-center gap-2">
            <Link href={program ? `/explore?program=${program}` : "/explore"} aria-current={city || program ? undefined : "page"} className={city || program ? "rounded-pill border border-line px-3 py-1 text-xs text-mut hover:text-ink dark:border-white/15 dark:hover:text-cream" : "rounded-pill border border-ink bg-ink px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-paper dark:border-cream dark:bg-cream dark:text-night"}>
              All
            </Link>
            {CITY_GROUPS.map((g) => (
              <Link
                key={g.id}
                href={program ? `/explore?city=${g.id}&program=${program}` : `/explore?city=${g.id}`}
                aria-current={city === g.id ? "page" : undefined}
                className={city === g.id ? "rounded-pill border border-ink bg-ink px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest text-paper dark:border-cream dark:bg-cream dark:text-night" : "rounded-pill border border-line px-3 py-1 text-xs text-mut hover:text-ink dark:border-white/15 dark:hover:text-cream"}
              >
                {g.label}
              </Link>
            ))}
          </nav>

          {(badCity || badProgram) && (
            <p className="mt-4 border-l-2 border-signal bg-surface px-4 py-3 text-sm text-ink/80 dark:bg-night-2 dark:text-cream/85">
              That filter isn&apos;t in the directory
              {badCity && <>{rawCity ? <> (<code className="font-mono">{rawCity}</code>)</> : null}</>}
              {badCity && badProgram ? " or " : ""}
              {badProgram && <>{rawProgram ? <> (<code className="font-mono">{rawProgram}</code>)</> : null}</>}
              , so it was ignored.{" "}
              <Link href={program ? `/explore?program=${program}` : "/explore"} className="text-signal underline underline-offset-4">
                Show everything
              </Link>
              .
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="min-w-0">
            <section>
              <SectionHead
                index="A"
                label="Colleges"
                title={
                  programName && cityGroup
                    ? `${programName} in ${cityGroup.label}`
                    : programName
                      ? `${programName} colleges`
                      : cityGroup
                        ? `${cityGroup.label} colleges`
                        : `${visible.length} institutions on file`
                }
                note={
                  programName
                    ? `Colleges below actually offer ${programName}. Open a card for the full record: pulse, fees, reviews, discussions.`
                    : "Open a card for the full record: pulse, fees, reviews, discussions."
                }
              />
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {visible.map((c) => {
                  const pulse = collegePulse(c.id);
                  const top = [...pulse].sort((a, b) => b.score - a.score)[0];
                  const low = [...pulse].sort((a, b) => a.score - b.score)[0];
                  return (
                    <div
                      key={c.id}
                      className="zine-card group flex flex-col justify-between rounded-md border border-line bg-surface p-5 transition-all hover:border-signal/60 hover:shadow-lift dark:border-white/12 dark:bg-night-2"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/40 pb-2.5 dark:border-white/5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-xs bg-signal/10 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold text-signal">
                              {c.universityId.toUpperCase()}
                            </span>
                            <span className="font-mono text-[0.65rem] text-mut">
                              📍 {cityOf(c.city)}
                            </span>
                          </div>
                          <span className="rounded-pill border border-line px-2 py-0.5 font-mono text-[0.58rem] uppercase text-mut dark:border-white/10">
                            est. {c.established}
                          </span>
                        </div>

                        <Link href={`/college/${c.slug}`} className="block">
                          <h3 className="mt-3 text-[1.05rem] font-bold leading-snug text-ink transition-colors group-hover:text-signal dark:text-cream">
                            {c.name}
                          </h3>
                        </Link>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink/70 dark:text-cream-2">{c.blurb}</p>

                        <div className="mt-3 flex flex-wrap gap-1">
                          {c.kind.map((k) => (
                            <span key={k} className="rounded-pill border border-line/50 bg-paper-2/50 px-2 py-0.5 text-[0.62rem] text-mut dark:border-white/10 dark:bg-night">
                              #{k}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 border-t border-line pt-3 dark:border-white/10">
                        <div className="flex items-center justify-between font-mono text-[0.62rem] tracking-wide">
                          <span className="text-mut">
                            strongest: <span className="font-semibold text-good">{top?.label} ({top?.score})</span>
                          </span>
                          <span className="text-mut">
                            watch out: <span className="font-semibold text-bad">{low?.label} ({low?.score})</span>
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between pt-1">
                          <Link
                            href={`/college/${c.slug}`}
                            className="font-mono text-[0.65rem] font-bold text-signal underline underline-offset-2 hover:text-signal-deep"
                          >
                            Explore File →
                          </Link>
                          <Link
                            href={`/compare?colleges=${c.slug}`}
                            className="font-mono text-[0.62rem] text-mut hover:text-ink dark:hover:text-cream"
                          >
                            + Compare
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {!visible.length && (
                  <div className="col-span-full border border-dashed border-line p-8 text-center dark:border-white/22">
                    <p className="text-sm text-ink/80 dark:text-cream/85">
                      No college matches{" "}
                      <b>{[programName, cityGroup?.label].filter(Boolean).join(" + ")}</b> yet.
                    </p>
                    <p className="mt-1.5 text-sm text-mut">
                      That combination is genuinely empty in the demo file — not a broken filter.
                    </p>
                    <Link
                      href={program ? `/explore?program=${program}` : city ? `/explore?city=${city}` : "/explore"}
                      className="mt-4 inline-block rounded-pill border border-ink px-4 py-2 font-mono text-[0.66rem] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-paper dark:border-cream dark:text-cream"
                    >
                      {program ? `All ${programName} colleges` : city ? `All of ${cityGroup?.label}` : "Show everything"}
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-8">
            <section>
              <h2 id="by-program" className="microlabel border-b border-line pb-2 dark:border-white/10">By program</h2>
              <nav aria-labelledby="by-program" className="mt-3 space-y-0">
                {PROGRAMS.map((p) => {
                  const cov = programCoverage(p.id);
                  return (
                    <Link
                      key={p.id}
                      href={city ? `/explore?program=${p.id}&city=${city}` : `/explore?program=${p.id}`}
                      aria-current={program === p.id ? "true" : undefined}
                      className="flex items-center justify-between border-b border-line py-2 text-sm hover:text-signal dark:border-white/6"
                    >
                      <span className={program === p.id ? "font-semibold text-signal" : "font-medium text-ink/80 dark:text-cream/85"}>{p.name}</span>
                      <span className="tabular font-mono text-[0.62rem] tracking-wide text-mut">{cov.colleges} coll · fees from {cov.feeRange ? `Rs ${Math.round(cov.feeRange[0] / 1000)}k–${Math.round(cov.feeRange[1] / 1000)}k` : "—"}</span>
                    </Link>
                  );
                })}
              </nav>
            </section>

            <section>
              <h2 id="by-university" className="microlabel border-b border-line pb-2 dark:border-white/10">By university</h2>
              <nav aria-labelledby="by-university" className="mt-3 space-y-0">
                {UNIVERSITIES.map((u) => (
                  <Link
                    key={u.id}
                    href={`/university/${u.slug}`}
                    className="flex items-center justify-between border-b border-line py-2 text-sm hover:text-signal dark:border-white/6"
                  >
                    <span className="font-medium text-ink/80 dark:text-cream/85">{u.shortName}</span>
                    <span className="tabular font-mono text-[0.62rem] tracking-wide text-mut">{collegesOfUniversity(u.id).length} on file →</span>
                  </Link>
                ))}
              </nav>
            </section>

            <section className="border border-dashed border-line p-4 dark:border-white/22">
              <p className="text-xs leading-relaxed text-mut">
                This directory is a <b>demo file</b>. Real coverage is provincial,
                then national. Missing a college?{" "}
                <Link href="/contribute" className="text-signal hover:underline">add it →</Link>
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default ExplorePage;