import type { TimelineEvent } from "@/lib/data/types";
import { DeltaBadge } from "@/components/ui/metrics";
import { cn } from "@/lib/utils";

const KIND_DOT: Record<TimelineEvent["kind"], string> = {
  metric: "bg-signal",
  fee: "bg-good",
  source: "bg-mixed",
  announcement: "bg-ink dark:bg-cream",
  community: "bg-signal/60",
};

const KIND_LABEL: Record<TimelineEvent["kind"], string> = {
  metric: "signal",
  fee: "fees",
  source: "source",
  announcement: "official",
  community: "community",
};

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative border-l border-line pl-6 dark:border-white/12 sm:pl-8">
      {events.map((e) => (
        <li key={e.id} className="relative pb-7 last:pb-0">
          <span
            className={cn("absolute -left-[1.42rem] top-1.5 grid size-3 place-items-center sm:-left-[1.72rem]", "sm:size-3")}
            aria-hidden
          >
            <span className={cn("size-2.5 rounded-full", KIND_DOT[e.kind])} />
          </span>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-[0.68rem] font-semibold tracking-widest tabular text-mut">
              {e.date.toUpperCase()}
            </span>
            <span className="microlabel">
              <span className="text-signal">✳</span> {KIND_LABEL[e.kind]}
            </span>
            {e.delta !== undefined && <DeltaBadge n={e.delta} />}
          </div>
          <p className="mt-1 text-[1.02rem] font-semibold leading-snug text-ink dark:text-cream">{e.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-mut">{e.detail}</p>
          {e.source && (
            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-widest text-mut">
              source: {e.source}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}