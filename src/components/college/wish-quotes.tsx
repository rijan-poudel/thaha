import type { WishQuote } from "@/lib/data/types";
import { TrustBadge } from "@/components/ui/trust";

const EMOTION_LABEL: Record<WishQuote["emotion"], string> = {
  warn: "watch out",
  glow: "would do again",
  neutral: "heads-up",
};

export function WishQuotes({ quotes }: { quotes: WishQuote[] }) {
  return (
    <div className="space-y-10">
      {quotes.map((q, i) => (
        <figure key={q.id} className="grid gap-4 md:grid-cols-[1.5rem_1fr_auto]">
          <span className="font-mono text-xs font-semibold tabular text-mut">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="microlabel mb-2 text-signal">
              what I wish I knew before joining
            </p>
            <blockquote className="max-w-3xl font-serif text-[1.3rem] italic leading-snug text-ink dark:text-cream sm:text-[1.55rem]">
              “{q.quote}”
            </blockquote>
            <figcaption className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="text-sm font-semibold text-ink/80 dark:text-cream/85">{q.reviewer}</span>
              <span className="font-mono text-[0.62rem] tracking-wide text-mut">
                {q.program} · {q.year}
              </span>
              <TrustBadge kind={q.tier === "verified-alumni" ? "verified" : q.tier === "verified-current" ? "verified" : "community"} />
              <span className="font-mono text-[0.62rem] uppercase tracking-widest text-mut">— {EMOTION_LABEL[q.emotion]}</span>
            </figcaption>
          </div>
          <span className="hidden text-6xl font-serif italic leading-none text-line md:block dark:text-white/15 select-none" aria-hidden>
            ”
          </span>
        </figure>
      ))}
    </div>
  );
}