import { cn } from "@/lib/utils";
import type { Integrity } from "@/lib/data/types";

const STYLES: Record<Integrity, { label: string; cls: string; hint: string }> = {
  official: {
    label: "OFFICIAL FACT",
    cls: "border-good/50 bg-good/10 text-good-deep dark:text-good",
    hint: "From an official source (notice, circular, university record)",
  },
  verified: {
    label: "VERIFIED STUDENT",
    cls: "border-ink/40 bg-ink/5 text-ink dark:border-cream/40 dark:bg-cream/5 dark:text-cream",
    hint: "Identity confirmed with a student document — never displayed",
  },
  community: {
    label: "UNVERIFIED OPINION",
    cls: "border-line text-mut dark:border-white/20 dark:text-cream-2",
    hint: "Any community member; approach as opinion, not fact",
  },
  "ai-summary": {
    label: "AI SUMMARY",
    cls: "border-signal/50 bg-signal/10 text-signal",
    hint: "Machine-generated from the evidence below. Every claim links back to its source.",
  },
  "public-source": {
    label: "PUBLIC SOURCE",
    cls: "border-mixed/50 bg-mixed/10 text-mixed",
    hint: "Aggregated from a public internet source",
  },
  college: {
    label: "OFFICIAL RESPONSE",
    cls: "border-ink/50 bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night",
    hint: "A statement from the college itself — students cannot edit it",
  },
};

export function TrustBadge({
  kind,
  withHint = false,
  className,
}: {
  kind: Integrity;
  withHint?: boolean;
  className?: string;
}) {
  const s = STYLES[kind];
  return (
    <>
      <span className={cn("inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[0.58rem] font-semibold tracking-[0.12em]", s.cls, className)} title={s.hint}>
        <span className="inline-block size-1.5 rounded-full bg-current opacity-70" />
        {s.label}
      </span>
      {withHint && <span className="microlabel block text-mut">{s.hint}</span>}
    </>
  );
}