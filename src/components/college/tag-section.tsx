import Link from "next/link";
import type { SentimentTag } from "@/lib/data/types";
import { SentimentBar, SplitLegend } from "@/components/ui/sentiment";
import { DeltaPill } from "@/components/ui/sentiment";

export function TagSection({
  tags,
  collegeSlug,
  showHoverQuote = true,
}: {
  tags: SentimentTag[];
  collegeSlug: string;
  showHoverQuote?: boolean;
}) {
  const columns = [0, 1].map((col) => tags.filter((_, i) => i % 2 === col));
  return (
    <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
      {columns.map((colTags, ci) => (
        <div key={ci} className="space-y-6">
          {colTags.map((t) => (
            <div key={t.id} className="group">
              <div className="flex items-baseline justify-between gap-3">
                <Link
                  href={`/college/${collegeSlug}/reviews#${t.id}`}
                  className="text-lg font-bold text-ink transition-colors hover:text-signal dark:text-cream"
                >
                  {t.label}
                </Link>
                <span className="flex items-center gap-2">
                  <DeltaPill value={t.trend} goodWhenPositive />
                  <span className="tabular font-mono text-xs text-mut">{t.count}×</span>
                </span>
              </div>
              <div className="mt-2">
                <SentimentBar split={t.split} />
              </div>
              {showHoverQuote && (
                <p className="mt-2 max-h-0 overflow-hidden text-sm italic leading-snug text-mut opacity-0 transition-all duration-200 group-hover:max-h-12 group-hover:opacity-100">
                  “{t.quote}” <span className="font-mono text-[0.6rem] not-italic tracking-wide">{t.quoteAttribution}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export { SplitLegend };