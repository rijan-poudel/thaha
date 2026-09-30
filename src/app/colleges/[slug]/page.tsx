import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLEGES, getCollege } from "@/lib/data/colleges";
import { collegeStats, listRants } from "@/lib/store";
import { Wall } from "@/components/wall";
import { Crawl, crawlItemsFrom } from "@/components/crawl";
import { MoodWeather } from "@/components/mood-weather";
import { ModeNote } from "@/components/mode-note";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const college = getCollege(slug);
  if (!college) return { title: "wall not found" };
  return {
    title: `${college.name} — the wall`,
    description: `Anonymous, verified-student posts about ${college.name}, ${college.city}. The emotional weather, the felt counts, the truth.`,
    alternates: { canonical: `/colleges/${college.slug}` },
  };
}

export default async function CollegeWallPage({ params }: Props) {
  const { slug } = await params;
  const college = getCollege(slug);
  if (!college) notFound();

  const [rants, stats] = await Promise.all([listRants(college.slug), collegeStats()]);
  const collegeStatsFor = stats.find((s) => s.college === college.slug);

  return (
    <>
      <section className="mx-auto max-w-[1140px] px-4 pb-10 pt-10 sm:px-6">
        <Link href="/colleges" className="link-accent text-[0.88rem]">
          ← all walls
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[46rem]">
            <p className="meta">
              {college.city} · {college.university} · est. {college.established}
            </p>
            <h1 className="display display-1 mt-2">{college.name}</h1>
            <p className="mt-3 max-w-[40rem] text-[1.02rem] leading-relaxed text-fg/85">{college.blurb}</p>
            <p className="meta mt-1.5">{college.note}</p>
          </div>
          <ModeNote />
        </div>

        <div className="card mt-8 max-w-[36rem] p-5">
          <MoodWeather stats={collegeStatsFor} />
        </div>
      </section>

      {rants.length >= 3 && (
        <Crawl items={crawlItemsFrom(rants, new Map([[college.slug, college.shortName]]))} />
      )}

      <section className="mx-auto max-w-[1140px] px-4 py-12 sm:px-6">
        <Wall
          initialRants={rants}
          colleges={COLLEGES}
          college={college}
          returnPath={`/colleges/${college.slug}`}
        />
      </section>
    </>
  );
}
