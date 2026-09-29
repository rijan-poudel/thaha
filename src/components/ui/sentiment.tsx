import { cn, pct } from "@/lib/utils";
import type { SentimentSplit } from "@/lib/data/types";

/** stacked sentiment bar (good / mixed / bad) */
export function SentimentBar({
  split,
  total,
  className,
}: {
  split: SentimentSplit;
  total?: number;
  className?: string;
}) {
  const sum = Math.max(1, split.good + split.mixed + split.bad);
  const g = Math.round((split.good / sum) * 100);
  const m = Math.round((split.mixed / sum) * 100);
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex h-2 w-full overflow-hidden rounded-sm">
        <div className="bg-good dark:bg-good" style={{ width: `${g}%` }} />
        <div className="bg-mixed" style={{ width: `${m}%` }} />
        <div className="bg-bad" style={{ width: `${100 - g - m}%` }} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.62rem] tracking-wide">
        <span className="font-medium text-good">{split.good} good</span>
        <span className="font-medium text-mixed">{split.mixed} mixed</span>
        <span className="font-medium text-bad">{split.bad} bad</span>
        {total && <span className="text-mut">n = {total}</span>}
      </div>
    </div>
  );
}

export function SplitLegend({ split }: { split: SentimentSplit }) {
  const sum = split.good + split.mixed + split.bad;
  return (
    <div className="flex items-center gap-3 font-mono text-[0.68rem] tracking-wide text-mut">
      <span>
        <span className="mr-1 inline-block size-2 rounded-full bg-good align-middle" />
        {pct(split.good, sum)}%
      </span>
      <span>
        <span className="mr-1 inline-block size-2 rounded-full bg-mixed align-middle" />
        {pct(split.mixed, sum)}%
      </span>
      <span>
        <span className="mr-1 inline-block size-2 rounded-full bg-bad align-middle" />
        {pct(split.bad, sum)}%
      </span>
    </div>
  );
}

/** "improving / worsening / flat" tag */
export function TrendTag({ n }: { n: number }) {
  if (n === 0) return <span className="microlabel">flat</span>;
  return n > 0 ? <span className="microlabel text-good">trending up</span> : <span className="microlabel text-bad">trending down</span>;
}

/** small delta pill: e.g. "+6.7%" with trend colour */
export function DeltaPill({
  value,
  goodWhenPositive = false,
  className,
}: {
  value: number;
  goodWhenPositive?: boolean;
  className?: string;
}) {
  const up = value > 0;
  const tone = value === 0 ? "text-mut" : up === goodWhenPositive ? "text-good" : "text-bad";
  return (
    <span className={cn("tabular font-mono text-[0.68rem] font-bold tracking-wide", tone, className)}>
      {value > 0 ? "▲" : value < 0 ? "▼" : "•"} {Math.abs(value)}%
    </span>
  );
}