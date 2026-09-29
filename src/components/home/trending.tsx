import Link from "next/link";
import { TRENDING_QUESTIONS } from "@/lib/data/live";
import { SectionHead, TagChip } from "@/components/design/primitives";
import { cn } from "@/lib/utils";

export function TrendingSection() {
  const max = Math.max(...TRENDING_QUESTIONS.map((t) => t.trending));
  return (
    <section className="border-b border-line dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <SectionHead
          index="01"
          label="Right now"
          title={
            <>
              Trending <span className="note normal-case text-mut">in the rooms</span>
            </>
          }
          note="Live questions students are actually asking — sorted by heat, not by us."
          href="/discussions"
          linkLabel="Open all discussions"
        />

        <ol className="mt-8 grid gap-px overflow-hidden border border-line md:grid-cols-2 dark:border-white/10">
          {TRENDING_QUESTIONS.map((t, i) => {
            const heat = Math.round((t.trending / max) * 100);
            return (
              <li
                key={t.id}
                className={cn(
                  "group relative overflow-hidden bg-surface transition-colors hover:bg-paper-2 dark:bg-night-2 dark:hover:bg-night-3",
                  i % 2 === 1 && "md:border-l md:border-line dark:md:border-white/10",
                  i >= 2 && "border-t border-line dark:border-white/10",
                  i >= 2 && i % 2 === 1 && "md:border-t md:border-line dark:md:border-white/10",
                  (i === 1 || i === 3) && "md:border-l md:border-line dark:md:border-white/10",
                )}
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1 bg-signal opacity-0 transition-opacity group-hover:opacity-100"
                  style={{ opacity: heat < 40 ? 0 : 0.5 }}
                />
                <Link href={t.link ?? "/discussions"} className="flex min-h-[7.5rem] flex-col justify-between p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-xs font-semibold tabular text-mut">/{String(i + 1).padStart(2, "0")}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[0.65rem] tracking-wide text-mut">
                        {t.timeLabel} · {t.replyCount} replies
                      </span>
                      <span
                        aria-hidden
                        className="rounded-full px-1.5 py-0.5 font-mono text-[0.6rem] font-bold tabular text-signal"
                        style={{ background: `color-mix(in srgb, var(--color-signal) ${heat}%, transparent)` }}
                      >
                        ▲{t.trending}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[1.05rem] font-semibold leading-snug text-ink transition-colors group-hover:text-signal dark:text-cream">
                      {t.title}
                    </h3>
                    {t.tag ? (
                      <span className="mt-2 block">
                        <TagChip>#{t.tag}</TagChip>
                      </span>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}