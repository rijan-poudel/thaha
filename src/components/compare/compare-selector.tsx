"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { College } from "@/lib/data/types";

/** Must match MAX_COMPARE in src/app/compare/page.tsx — the URL is validated too. */
const MAX = 4;

export function CompareSelector({ colleges, all }: { colleges: College[]; all: College[] }) {
  const router = useRouter();
  const params = useSearchParams();

  const full = colleges.length >= MAX;

  const setIds = (ids: string[]) => {
    const next = new URLSearchParams(params.toString());
    if (ids.length) next.set("colleges", ids.join(","));
    else next.delete("colleges");
    router.replace(`/compare?${next.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-stretch gap-4"
        role="group"
        aria-label={`Colleges in this comparison (${colleges.length} of ${MAX})`}
      >
        {colleges.map((c) => (
          <div
            key={c.id}
            className="flex items-center gap-2 border border-line bg-surface px-4 py-3 dark:border-white/15 dark:bg-night-2"
          >
            <div>
              <p className="max-w-[16rem] truncate text-sm font-bold text-ink dark:text-cream">{c.shortName}</p>
              <p className="font-mono text-[0.6rem] tracking-wide text-mut">
                {c.city} · {c.universityId.toUpperCase()}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Remove ${c.shortName} from the comparison`}
              onClick={() => setIds(colleges.map((x) => x.id).filter((id) => id !== c.id))}
              className="ml-1 grid size-6 place-items-center rounded-sm text-mut transition-colors hover:bg-bad/10 hover:text-bad"
            >
              <span aria-hidden>✕</span>
            </button>
          </div>
        ))}
      </div>

      <p aria-live="polite" className="font-mono text-[0.62rem] tracking-wide text-mut">
        {full
          ? `Four is the ceiling — a fifth column stops being a comparison.`
          : `${colleges.length} of ${MAX} selected · pick at least two.`}
      </p>

      <div className="flex flex-wrap gap-2">
        {all
          .filter((c) => !colleges.some((x) => x.id === c.id))
          .map((c) => (
            <button
              key={c.id}
              type="button"
              disabled={full}
              onClick={() => setIds([...colleges.map((x) => x.id), c.id])}
              className={cn(
                "rounded-pill border px-3 py-1 text-[0.78rem] transition-all",
                full
                  ? "cursor-not-allowed border-line text-mut/40 dark:border-white/10"
                  : "border-line text-mut hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream",
              )}
            >
              <span aria-hidden>+ </span>
              {c.shortName}
            </button>
          ))}
      </div>
    </div>
  );
}
