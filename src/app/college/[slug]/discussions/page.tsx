import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollegeBySlug } from "@/lib/data/db";
import { threadsFor } from "@/lib/data/threads";
import { ThreadList } from "@/components/discussions/thread-list";
import { MicroLabel } from "@/components/design/primitives";
import { VerifyCard } from "@/components/college/sidebar";
import { socialCard } from "@/lib/site";

export function generateMetadata({ params }: PageProps<"/college/[slug]/discussions">): Promise<Metadata> {
  return params.then(({ slug }) => {
    const c = getCollegeBySlug(slug);
    if (!c) return { title: "Discussion room" };
    const path = `/college/${c.slug}/discussions`;
    const blurb = `What students at ${c.name} are actually asking — fee hikes, attendance, labs, placements.`;
    return {
      title: `${c.name} — the discussion room`,
      description: blurb,
      alternates: { canonical: path },
      openGraph: socialCard(path, `${c.name} — the discussion room`, blurb),
    };
  });
}

export default function CollegeDiscussions({ params }: PageProps<"/college/[slug]/discussions">) {
  return params.then(({ slug }) => <Page slug={slug} />);
}

async function Page({ slug }: { slug: string }) {
  const college = getCollegeBySlug(slug);
  if (!college) notFound();
  const threads = threadsFor(college.id);

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> discussion room
          </MicroLabel>
          <h1 className="display-3 mt-2">
            {college.name}
            <span className="note normal-case text-mut"> — the student room</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Attendance, fees, teachers, Saturdays — the conversations the brochure
            never hosts. Inside voice stays civil; criticism stays fair.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <ThreadList threads={threads} />
        <div className="mt-8 max-w-sm">
          <VerifyCard />
        </div>
      </div>
    </main>
  );
}