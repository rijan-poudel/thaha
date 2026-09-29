"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { EvidenceSummary } from "@/lib/data/types";
import type { EvidenceRefLink } from "@/lib/data/db";
import { TrustBadge } from "@/components/ui/trust";
import { cn } from "@/lib/utils";

const SOURCE_HINTS: Record<string, string> = {
  reviews: "from structured student reviews",
  discussions: "from community threads",
  official: "from official records (fee notices, circulars)",
  "public-source": "from public internet sources",
};

export function EvidenceBlock({
  summary,
  refLinks = {},
}: {
  summary: EvidenceSummary;
  refLinks?: Record<string, EvidenceRefLink>;
}) {
  const [open, setOpen] = useState(false);

  const capped = open ? summary.claims : summary.claims.slice(0, 2);

  return (
    <div className="border border-line bg-surface dark:border-white/12 dark:bg-night-2">
      <div className="flex items-start justify-between gap-4 border-b border-line p-5 dark:border-white/10">
        <TrustBadge kind="ai-summary" withHint />
        <span className="microlabel hidden text-right sm:block">
          generated {summary.generated} · demo pipeline
        </span>
      </div>

      <div className="p-5">
        <p className="max-w-3xl text-[1.35rem] font-semibold leading-snug text-ink dark:text-cream">
          “{summary.headline}”
        </p>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[0.68rem] tracking-wide text-mut">
          <span>based on {summary.basedOn.reviews} reviews</span>
          <span>· {summary.basedOn.discussions} discussions</span>
          <span>· {summary.basedOn.sources} official sources</span>
        </div>

        <ul className="mt-6 space-y-4">
          {capped.map((claim, i) => (
            <li key={i} className="border-l-2 border-line pl-4 dark:border-white/15">
              <p className="text-[0.95rem] leading-relaxed text-ink/85 dark:text-cream/85">{claim.text}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="microlabel">{claim.category}</span>
                {claim.tags.map((t) => (
                  <span key={t} className="font-mono text-[0.62rem] text-signal">{t}</span>
                ))}
                <span className="font-mono text-[0.62rem] text-mut">
                  · {SOURCE_HINTS[claim.source] ?? claim.source}
                </span>
                {claim.sample ? (
                  <span className="font-mono text-[0.62rem] text-mut">· n={claim.sample}</span>
                ) : null}
                {claim.refIds.length > 0 && (
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {claim.refIds.map((id) => {
                      const link = refLinks[id];
                      if (!link) {
                        return (
                          <span key={id} className="font-mono text-[0.62rem] text-mut">
                            · {id}
                          </span>
                        );
                      }
                      return (
                        <Link
                          key={id}
                          href={link.href}
                          title={link.label}
                          {...(link.external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className="truncate font-mono text-[0.62rem] text-signal underline decoration-dotted underline-offset-2 hover:text-ink dark:hover:text-cream"
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>

        {summary.claims.length > 2 && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-5 font-mono text-[0.68rem] uppercase tracking-widest text-signal hover:text-ink dark:hover:text-cream"
          >
            {open ? "− collapse evidence" : `+ show all ${summary.claims.length} claims`}
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="border-t border-line px-5 py-4 font-mono text-[0.62rem] leading-relaxed tracking-wide text-mut dark:border-white/10">
              Every claim above links to the records behind it — reviews,
              discussion threads, and official sources. If a claim has no link,
              treat it as unverified.{" "}
              <Link href="/how-it-works" className="text-signal hover:underline">
                how evidence works →
              </Link>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ClaimCount({ summary }: { summary: EvidenceSummary }) {
  return (
    <div className={cn("flex flex-wrap gap-4 font-mono text-[0.68rem] tracking-wide text-mut")}>
      <span>{summary.claims.length} claims</span>
      <span>{summary.basedOn.reviews} reviews</span>
      <span>{summary.basedOn.discussions} discussions</span>
      <span>{summary.basedOn.sources} sources</span>
    </div>
  );
}