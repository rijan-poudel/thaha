import type { Claim } from "@/lib/data/types";
import { pct } from "@/lib/utils";

const BUCKETS = [
  { key: "agree", label: "Agree" },
  { key: "mostly", label: "Mostly agree" },
  { key: "mixed", label: "Mixed" },
  { key: "disagree", label: "Disagree" },
] as const;

export function RealityCheck({ claims }: { claims: Claim[] }) {
  return (
    <div>
      <p className="mb-6 max-w-xl text-sm leading-relaxed text-mut">
        Colleges claim things. Students live them. We put the claim and the
        evidence next to each other — nobody is called a liar, the gap just talks.
      </p>

      <ul className="space-y-6">
        {claims.map((c) => {
          const agreeShare = pct(c.distribution.agree + c.distribution.mostly, c.count);
          return (
            <li key={c.id} className="grid gap-5 border-b border-line pb-6 lg:grid-cols-[1.1fr_1.4fr] dark:border-white/10">
              <div className="grid gap-1">
                <span className="microlabel mb-1">
                  brochure says · <span className="text-mut">{c.source} · {c.sourceDate}</span>
                </span>
                <p className="font-mono text-lg font-medium leading-snug text-ink dark:text-cream">
                  “{c.claim}”
                </p>
              </div>

              <div className="lg:pl-6 lg:border-l lg:border-line dark:lg:border-white/10">
                <div className="grid gap-2">
                  {BUCKETS.map((b) => (
                    <div key={b.key} className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-3">
                      <span className="text-xs text-mut">{b.label}</span>
                      <div className="relative h-[6px] overflow-hidden rounded-sm bg-line/60 dark:bg-white/10">
                        <div
                          className={
                            b.key === "agree"
                              ? "h-full bg-good"
                              : b.key === "mostly"
                                ? "h-full bg-good/60"
                                : b.key === "mixed"
                                  ? "h-full bg-mixed"
                                  : "h-full bg-bad"
                          }
                          style={{ width: `${pct(c.distribution[b.key], c.count)}%` }}
                        />
                      </div>
                      <span className="text-right font-mono text-xs tabular text-mut">
                        {c.distribution[b.key]}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[0.62rem] tracking-wide text-mut">
                  <span>
                    {agreeShare}% agree or mostly agree · n = {c.count}
                  </span>
                  {c.link && <a href={c.link} className="text-signal hover:underline">source →</a>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}