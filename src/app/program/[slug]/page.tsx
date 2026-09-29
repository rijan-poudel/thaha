import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProgramBySlug, collegesOfProgram, collegePrograms, programCoverage, getUniversity } from "@/lib/data/db";
import { LeaderRow } from "@/components/design/primitives";
import { socialCard } from "@/lib/site";

export function generateMetadata({ params }: PageProps<"/program/[slug]">): Promise<Metadata> {
  return params.then(({ slug }) => {
    const p = getProgramBySlug(slug);
    if (!p) return { title: "Program" };
    const path = `/program/${p.slug}`;
    const blurb = `Every college in Nepal that runs ${p.name}, with fees, reviews and evidence side by side.`;
    return {
      title: `${p.name} — where to study it`,
      description: blurb,
      alternates: { canonical: path },
      openGraph: socialCard(path, `${p.name} — thaha`, blurb),
    };
  });
}

export default function ProgramPage({ params }: PageProps<"/program/[slug]">) {
  return params.then(({ slug }) => <Page slug={slug} />);
}

async function Page({ slug }: { slug: string }) {
  const program = getProgramBySlug(slug);
  if (!program) notFound();
  const colleges = collegesOfProgram(program.id);
  const cov = programCoverage(program.id);

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[0.62rem] tracking-widest text-mut">
            <Link href="/explore" className="hover:text-signal">programs</Link>
            <span aria-hidden>/</span>
            <span className="text-ink dark:text-cream">{program.name}</span>
          </div>
          <h1 className="display-2 mt-4">{program.name}</h1>
          <p className="note mt-3 max-w-2xl">{program.longName}</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Same degree, different realities. The fee alone swings by lakhs depending on
            the college — this page maps where you&apos;d actually study it.
          </p>
          <div className="mt-6 grid max-w-2xl gap-x-10 sm:grid-cols-3">
            <LeaderRow strong label="Colleges on file" value={String(cov.colleges)} />
            <LeaderRow strong label="With fees listed" value={String(cov.withFees)} />
            <LeaderRow
              strong
              label="All-in fee range"
              value={cov.feeRange ? `Rs ${Math.round(cov.feeRange[0] / 1000)}k–${Math.round(cov.feeRange[1] / 1000)}k` : "—"}
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h2 className="microlabel mb-6 border-b border-line pb-3 dark:border-white/10">
          every {program.name} college · sorted by fee
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-sm">
            <thead>
              <tr className="font-mono text-[0.62rem] uppercase tracking-widest text-mut">
                <th className="border-b border-line pb-3 pr-4 text-left dark:border-white/10">College</th>
                <th className="border-b border-line pb-3 pr-4 text-left dark:border-white/10">University</th>
                <th className="border-b border-line pb-3 pr-4 text-right dark:border-white/10">Fee / year</th>
                <th className="border-b border-line pb-3 pr-4 text-right dark:border-white/10">Seats</th>
                <th className="border-b border-line pb-3 text-left dark:border-white/10">Notes</th>
              </tr>
            </thead>
            <tbody>
              {colleges
                .map((c) => {
                  const cp = collegePrograms(c.id).find((x) => x.programId === program.id);
                  return { c, cp };
                })
                .sort((a, b) => (a.cp?.fee.range?.[0] ?? Infinity) - (b.cp?.fee.range?.[0] ?? Infinity))
                .map(({ c, cp }) => {
                  const lowest = [...colleges]
                    .map((x) => collegePrograms(x.id).find((y) => y.programId === program.id)?.fee.range?.[0] ?? Infinity)
                    .sort((a, b) => a - b)[0];
                  const isLowest = (cp?.fee.range?.[0] ?? Infinity) === lowest;
                  return (
                    <tr key={c.id} className="align-top">
                      <td className="border-b border-line py-4 pr-4 dark:border-white/8">
                        <Link href={`/college/${c.slug}`} className="font-bold text-ink hover:text-signal dark:text-cream">{c.shortName}</Link>
                        <p className="mt-0.5 font-mono text-[0.6rem] tracking-wide text-mut">{c.city} · est. {c.established}</p>
                      </td>
                      <td className="border-b border-line px-4 py-4 font-mono text-[0.66rem] uppercase tracking-wide text-mut dark:border-white/8">
                        {getUniversity(c.universityId)?.shortName}
                      </td>
                      <td className="border-b border-line px-4 py-4 text-right dark:border-white/8">
                        <span className="tabular font-semibold text-ink dark:text-cream">{cp?.fee.perYear}</span>
                        {isLowest && cp && <p className="font-mono text-[0.6rem] tracking-wide text-good">lowest on file</p>}
                        {cp && <p className="font-mono text-[0.58rem] tracking-wide text-mut">Δ {cp.fee.history[0]?.change ?? "—"}</p>}
                      </td>
                      <td className="border-b border-line px-4 py-4 text-right tabular text-mut dark:border-white/8">{cp?.seats}</td>
                      <td className="border-b border-line px-4 py-4 text-left text-xs leading-relaxed text-mut dark:border-white/8">{cp?.notes}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/compare?colleges=${colleges.map((c) => c.id).slice(0, 3).join(",")}`}
            className="rounded-pill border border-ink bg-ink px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-paper transition-colors hover:bg-signal dark:border-cream dark:bg-cream dark:text-night"
          >
            Compare the top picks →
          </Link>
          <Link href="/contribute" className="rounded-pill border border-line px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-widest text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream">
            Missing a college? add it
          </Link>
        </div>
      </div>
    </main>
  );
}