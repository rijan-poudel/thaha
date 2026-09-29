import Link from "next/link";
import type { Thread, SentimentTag } from "@/lib/data/types";
import { TagChip } from "@/components/design/primitives";

export function AskCard({ college, collegeSlug, threads }: { college: string; collegeSlug: string; threads: Thread[] }) {
  const top = [...threads].sort((a, b) => b.votes - a.votes).slice(0, 3);
  return (
    <div className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
      <p className="microlabel mb-1">
        <span aria-hidden className="mr-1.5 text-signal">✳</span>
        Ask {college}
      </p>
      <h3 className="mt-1 text-[1.05rem] font-bold leading-snug text-ink dark:text-cream">
        How strict is attendance? How much did you actually pay?
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-mut">
        Real questions the community keeps asking — answered by people already
        studying there.
      </p>

      <ul className="mt-4 space-y-3 border-t border-line pt-4 dark:border-white/10">
        {top.map((t) => (
          <li key={t.id}>
            <Link
              href={`/discussions/${t.id}`}
              className="group flex items-baseline justify-between gap-3"
            >
              <span className="text-sm leading-snug text-ink/85 transition-colors group-hover:text-signal dark:text-cream/85">
                {t.title}
              </span>
              <span className="shrink-0 font-mono text-[0.62rem] tabular text-mut">
                ▲ {t.votes}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href={`/college/${collegeSlug}/discussions`}
        className="microlabel mt-4 block border-t border-line pt-3 text-signal hover:text-ink dark:hover:text-cream"
      >
        Open {college} discussions →
      </Link>
    </div>
  );
}

export function VerifyCard() {
  return (
    <div className="border border-dashed border-line p-5 dark:border-white/22">
      <p className="text-sm font-bold text-ink dark:text-cream">Study here?</p>
      <p className="mt-1 text-sm leading-relaxed text-mut">
        Verified students carry the most weight on this page. Verify with a single
        document — your name stays private, your badge does the talking.
      </p>
      <Link href="/contribute" className="microlabel mt-3 inline-block text-signal hover:text-ink dark:hover:text-cream">
        Contribute an honest review →
      </Link>
    </div>
  );
}

export function TagAside({ tags, collegeSlug }: { tags: SentimentTag[]; collegeSlug: string }) {
  const top = [...tags].sort((a, b) => b.count - a.count).slice(0, 8);
  return (
    <div>
      <p className="microlabel mb-3">Most-said words on this campus</p>
      <div className="flex flex-wrap gap-2">
        {top.map((t) => (
          <TagChip key={t.id} href={`/college/${collegeSlug}/reviews#${t.id}`}>
            {t.label}
            <span className="tabular font-mono text-[0.62rem] opacity-60">{t.count}</span>
          </TagChip>
        ))}
      </div>
    </div>
  );
}