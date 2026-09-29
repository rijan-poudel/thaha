import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { THREADS } from "@/lib/data/threads";
import { getCollege, getUniversity } from "@/lib/data/db";
import { ThreadItem } from "@/components/discussions/thread-list";
import { MicroLabel, TagChip } from "@/components/design/primitives";
import { TrustBadge } from "@/components/ui/trust";

export function generateMetadata({ params }: PageProps<"/discussions/[id]">): Promise<Metadata> {
  return params.then(({ id }) => {
    const t = THREADS.find((x) => x.id === id);
    return {
      title: t ? `${t.title}` : "Discussion",
      // Individual UGC threads: index the hub, don't churn indexes with thin
      // crowd-sourced pages. Follows links so the rooms stay crawlable.
      robots: { index: false, follow: true },
      alternates: { canonical: `/discussions/${id}` },
    };
  });
}

export default function ThreadPage({ params }: PageProps<"/discussions/[id]">) {
  return params.then(({ id }) => <Page id={id} />);
}

async function Page({ id }: { id: string }) {
  const thread = THREADS.find((t) => t.id === id);
  if (!thread) notFound();
  const college = thread.collegeId ? getCollege(thread.collegeId) : undefined;
  const related =
    college
      ? THREADS.filter((t) => t.collegeId === college.id && t.id !== id).slice(0, 3)
      : THREADS.filter((t) => !t.collegeId && t.id !== id).slice(0, 3);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[0.62rem] tracking-widest text-mut">
            <Link href="/discussions" className="hover:text-signal">discussions</Link>
            <span aria-hidden>/</span>
            {college && (
              <>
                <Link href={`/college/${college.slug}/discussions`} className="hover:text-signal">{college.shortName}</Link>
                <span aria-hidden>/</span>
              </>
            )}
            <span className="text-ink dark:text-cream">{thread.title.slice(0, 40)}…</span>
          </div>

          <div className="border-b border-line pb-6 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <TagChip tone="signal">#{thread.tag}</TagChip>
              {college ? (
                <TagChip href={`/college/${college.slug}`}>{college.shortName} room</TagChip>
              ) : (
                <TagChip>global room</TagChip>
              )}
            </div>
            <h1 className="display-3 mt-3">{thread.title}</h1>
            <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-ink/80 dark:text-cream/85">{thread.body}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.66rem] tracking-wide text-mut">
              <span>asked by {thread.author}</span>
              <TrustBadge kind={thread.tier === "community" ? "community" : "verified"} />
              <span>{thread.time}</span>
              <span>▲ {thread.votes} · {thread.replyCount} replies</span>
            </div>
          </div>

          <div className="mt-2">
            <ThreadItem thread={thread} />
          </div>

          <div className="mt-10 border-t border-line pt-5 dark:border-white/10">
            <p className="microlabel mb-2">related threads</p>
            <div className="space-y-0">
              {related.map((t) => (
                <Link
                  key={t.id}
                  href={`/discussions/${t.id}`}
                  className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-sm hover:text-signal dark:border-white/6"
                >
                  <span className="font-medium text-ink/85 dark:text-cream/90">{t.title}</span>
                  <span className="shrink-0 font-mono text-[0.6rem] tabular text-mut">▲ {t.votes} · {t.replies.length}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {college && (
            <div className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
              <MicroLabel tone="signal">{college.shortName}</MicroLabel>
              <h2 className="mt-2 text-lg font-bold text-ink dark:text-cream">{college.name}</h2>
              <p className="mt-1.5 line-clamp-2 text-sm text-mut">{college.blurb}</p>
              <div className="mt-3 flex flex-wrap gap-2 font-mono text-[0.6rem] tracking-wide text-mut">
                <span>{getUniversity(college.universityId)?.shortName}</span>
                <span>· {college.city}</span>
                <span>· est. {college.established}</span>
              </div>
              <Link href={`/college/${college.slug}`} className="microlabel mt-4 block border-t border-line pt-3 text-signal hover:text-ink dark:hover:text-cream">
                Full profile →
              </Link>
            </div>
          )}
          <div className="border border-dashed border-line p-5 dark:border-white/22">
            <p className="text-sm font-bold text-ink dark:text-cream">Ground rules</p>
            <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-mut">
              <li>· no doxxing, no name-calling</li>
              <li>· claims need receipts, opinions need patience</li>
              <li>· mods only intervene for abuse, not disagreement</li>
            </ul>
          </div>
          <div className="font-mono text-[0.6rem] leading-relaxed tracking-wide text-mut">
            demo thread · identities are fictional. production threads carry privacy-preserving verification badges.
          </div>
        </aside>
      </div>
    </main>
  );
}