import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUniversityBySlug, collegesOfUniversity, collegePulse, collegePrograms } from "@/lib/data/db";
import { MicroLabel } from "@/components/design/primitives";
import { socialCard } from "@/lib/site";

export function generateMetadata({ params }: PageProps<"/university/[slug]">): Promise<Metadata> {
  return params.then(({ slug }) => {
    const u = getUniversityBySlug(slug);
    if (!u) return { title: "University" };
    const path = `/university/${u.slug}`;
    const blurb = `Every affiliated college on file for ${u.name}, with programs, fees and student evidence.`;
    return {
      title: `${u.name} — colleges on file`,
      description: blurb,
      alternates: { canonical: path },
      openGraph: socialCard(path, `${u.name} — thaha`, blurb),
    };
  });
}

export default function UniversityPage({ params }: PageProps<"/university/[slug]">) {
  return params.then(({ slug }) => <Page slug={slug} />);
}

async function Page({ slug }: { slug: string }) {
  const u = getUniversityBySlug(slug);
  if (!u) notFound();
  const colleges = collegesOfUniversity(u.id);

  const allPrograms = [
    ...new Set(colleges.flatMap((c) => collegePrograms(c.id).map((cp) => cp.programId))),
  ];
  const cheapest = colleges
    .flatMap((c) => collegePrograms(c.id).map((cp) => ({ c, cp })))
    .filter((x) => x.cp.fee.range)
    .sort((a, b) => a.cp.fee.range![0] - b.cp.fee.range![0])[0];

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[0.62rem] tracking-widest text-mut">
            <Link href="/explore" className="hover:text-signal">universities</Link>
            <span aria-hidden>/</span>
            <span className="text-ink dark:text-cream">{u.name}</span>
          </div>
          <h1 className="display-2 mt-4">{u.name}</h1>
          <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-ink/75 dark:text-cream/80">
            {u.description}
          </p>
          <div className="mt-6 grid max-w-2xl grid-cols-2 gap-x-10 sm:grid-cols-4">
            {[
              ["Type", u.type],
              ["Founded", String(u.established)],
              ["Campuses on file", String(colleges.length)],
              ["Programs on file", String(allPrograms.length)],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-line pt-2 dark:border-white/10">
                <p className="font-mono text-[0.6rem] uppercase tracking-widest text-mut">{k}</p>
                <p className="mt-1 text-sm font-semibold text-ink dark:text-cream">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 text-sm text-mut">
            <span className="microlabel dark:text-cream-2">official</span>
            <a href={u.website} target="_blank" rel="noreferrer" className="ml-2 text-signal hover:underline">
              {u.website}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h2 className="microlabel border-b border-line pb-3 dark:border-white/10">
          {colleges.length} affiliated colleges on file
        </h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {colleges.map((c) => {
            const pulse = collegePulse(c.id);
            const best = [...pulse].sort((a, b) => b.score - a.score)[0];
            const progs = collegePrograms(c.id);
            const feeFloor = progs.filter((p) => p.fee.range).sort((a, b) => a.fee.range![0] - b.fee.range![0])[0];
            return (
              <Link
                key={c.id}
                href={`/college/${c.slug}`}
                className="group border border-line bg-surface p-5 transition-colors hover:border-signal dark:border-white/12 dark:bg-night-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <MicroLabel tone="signal">{c.shortName}</MicroLabel>
                  <MicroLabel>{c.city}</MicroLabel>
                  <MicroLabel>{c.ownership}</MicroLabel>
                </div>
                <h3 className="mt-3 text-[1.05rem] font-bold leading-snug text-ink group-hover:text-signal dark:text-cream">
                  {c.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink/65 dark:text-cream-2">{c.blurb}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 font-mono text-[0.6rem] tracking-wide dark:border-white/10">
                  <span className="text-mut">
                    top signal <span className="text-good">{best?.label} {best?.score}</span>
                  </span>
                  <span className="text-mut">
                    fees from <span className="text-ink dark:text-cream">{feeFloor ? feeFloor.fee.perYear : "—"}</span>
                  </span>
                </div>
              </Link>
            );
          })}
          {!colleges.length && (
            <p className="col-span-full border border-dashed border-line p-6 text-sm text-mut dark:border-white/22">
              No demo colleges on file for this university yet.
            </p>
          )}
        </div>

        {cheapest && (
          <p className="mt-6 font-mono text-[0.62rem] tracking-wide text-mut">
            cheapest listed seat under {u.shortName}:{" "}
            <Link href={`/college/${cheapest.c.slug}`} className="text-signal hover:underline">
              {cheapest.c.shortName}
            </Link>{" "}
            · {cheapest.cp.fee.perYear}
          </p>
        )}
      </div>
    </main>
  );
}