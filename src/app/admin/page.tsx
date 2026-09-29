import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { getReviewQueue } from "@/lib/data/reviews-service";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getProgram, REVIEWS } from "@/lib/data/db";
import { getDataSource } from "@/lib/env";
import { ModerationForm } from "@/components/admin/moderation-form";
import { MicroLabel } from "@/components/design/primitives";

// `index: false` is belt-and-braces alongside the `/admin` robots disallow and
// the env gate: every other gated surface here (profile, verify, contribute)
// declares it, and a crawler that ignores robots.txt should still get no
// instruction to store this page.
export const metadata: Metadata = {
  title: "Operations (admin)",
  robots: { index: false, follow: false },
};

// The panel is gated per-request (never prerendered). All authorization flows
// through the centralized requireAdmin() server guard.
export const dynamic = "force-dynamic";

async function countState() {
  const admin = getSupabaseAdminClient();
  const [{ count: pending }, { count: published }, { count: approvals }] = await Promise.all([
    admin.from("reviews").select("id", { count: "exact", head: true }).in("moderation", ["pending", "needs_review"]).eq("is_demo", false),
    admin.from("reviews").select("id", { count: "exact", head: true }).eq("moderation", "approved").eq("is_demo", false),
    admin.from("identity_verifications").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  return { pending: pending ?? 0, published: published ?? 0, approvals: approvals ?? 0 };
}

export default async function AdminPage() {
  await requireAdmin();

  const seedMode = getDataSource() === "seed";
  const [queue, counts] = seedMode
    ? [null, null]
    : await Promise.all([getReviewQueue(), countState()]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6 dark:border-white/10">
        <div>
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> operations
          </MicroLabel>
          <h1 className="display-3 mt-2">The dashboard behind the truths</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/75 dark:text-cream/80">
            Moderation queue, ingest jobs, ledger freshness, audit log. Plain and
            utilitarian — nobody smiles in the boiler room.
          </p>
        </div>
        <span className="font-mono text-[0.62rem] tracking-widest text-mut">live · postgres</span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {seedMode ? (
          <>
            <div className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
              <p className="microlabel">Queue: reviews</p>
              <p className="mt-2 font-mono text-3xl font-bold text-mut">—</p>
            </div>
            <div className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
              <p className="microlabel">Published (real)</p>
              <p className="mt-2 font-mono text-3xl font-bold text-mut">0</p>
            </div>
            <div className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
              <p className="microlabel">Demo reviews on file</p>
              <p className="mt-2 font-mono text-3xl font-bold text-ink dark:text-cream">{REVIEWS.length}</p>
            </div>
          </>
        ) : (
          [
            ["Queue: reviews", String(counts?.pending)],
            ["Published (real)", String(counts?.published)],
            ["Verification requests", String(counts?.approvals)],
          ].map(([k, v]) => (
            <div key={k} className="border border-line bg-surface p-5 dark:border-white/12 dark:bg-night-2">
              <p className="microlabel">{k}</p>
              <p className="mt-2 font-mono text-3xl font-bold text-ink dark:text-cream">{v}</p>
            </div>
          ))
        )}
      </div>

      <section className="mt-10">
        <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">moderation queue · reviews</h2>
        {seedMode ? (
          <div className="mt-4 rounded-sm border border-dashed border-line p-6 dark:border-white/22">
            <p className="text-sm font-bold text-ink dark:text-cream">
              The moderation queue is not available in seed mode.
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-mut">
              No Supabase credentials are configured — the demo build serves seed data only.
              Connect a Supabase project and set DATA_SOURCE=supabase (or hybrid) to surface
              real submissions here.
            </p>
          </div>
        ) : queue && queue.length === 0 ? (
          <div className="mt-4 p-6 text-sm text-mut">Queue is clear. Reviews move only when a moderator decides.</div>
        ) : (
          queue &&
          queue.map((r) => {
            const program = getProgram(r.program_id ?? "");
            return (
              <div key={r.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink dark:text-cream">{r.text.slice(0, 120)}</p>
                    <p className="mt-0.5 font-mono text-[0.6rem] tracking-wide text-mut">
                      {r.id.slice(0, 8)} · {program?.name ?? r.program_id} · tier {r.tier} · mod {r.moderation}
                    </p>
                  </div>
                </div>
                {r.dimension_scores && Object.keys(r.dimension_scores).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Object.entries(r.dimension_scores as Record<string, number>).map(([d, v]) => (
                      <span key={d} className="rounded-sm border border-line px-1.5 py-0.5 font-mono text-[0.6rem] text-mut dark:border-white/15">
                        {d} {v > 0 ? "↑" : v < 0 ? "↓" : "•"}
                      </span>
                    ))}
                  </div>
                )}
                <ModerationForm reviewId={r.id} />
              </div>
            );
          })
        )}
        <p className="mt-2 font-mono text-[0.6rem] tracking-wide text-mut">
          publish runs <b>recompute_college_metrics</b> on stored answers (real-only) and logs an audit line.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="microlabel border-b border-line pb-2 dark:border-white/10">ingest jobs · demo rendering</h2>
        <div className="mt-4 overflow-x-auto border border-line dark:border-white/12">
          <table className="w-full min-w-[42rem] text-sm">
            <thead className="font-mono text-[0.62rem] uppercase tracking-widest text-mut">
              <tr>
                <th className="border-b border-line px-4 py-2.5 text-left dark:border-white/10">job</th>
                <th className="border-b border-line px-4 py-2.5 text-left dark:border-white/10">source</th>
                <th className="border-b border-line px-4 py-2.5 text-right dark:border-white/10">status</th>
                <th className="border-b border-line px-4 py-2.5 text-right dark:border-white/10">rows</th>
                <th className="border-b border-line px-4 py-2.5 text-right dark:border-white/10">last run</th>
              </tr>
            </thead>
            <tbody className="text-ink/85 dark:text-cream/85">
              {[
                ["Official fee notices sweep", "notice boards + university circulars", "ok", "19", "18m"],
                ["Pulse recompute", "metric_scores (db trigger)", "ok", "—", "on publish"],
                ["AI summary regeneration", "ai_extractions", "scheduled", "—", "—"],
                ["Verification document match", "auth + documents", "idle", "0", "3h"],
              ].map(([job, source, status, rows, last]) => (
                <tr key={job}>
                  <td className="border-b border-line px-4 py-2.5 font-medium dark:border-white/8">{job}</td>
                  <td className="border-b border-line px-4 py-2.5 font-mono text-[0.66rem] text-mut dark:border-white/8">{source}</td>
                  <td className="border-b border-line px-4 py-2.5 text-right dark:border-white/8">
                    <span className={
                      status === "ok" ? "rounded-pill border border-good/40 bg-good/10 px-2 py-0.5 font-mono text-[0.6rem] tracking-wide text-good" :
                      status === "scheduled" ? "rounded-pill border border-mixed/40 bg-mixed/10 px-2 py-0.5 font-mono text-[0.6rem] tracking-wide text-mixed" :
                      "rounded-pill border border-line px-2 py-0.5 font-mono text-[0.6rem] tracking-wide text-mut dark:border-white/15"
                    }>{status}</span>
                  </td>
                  <td className="border-b border-line px-4 py-2.5 text-right tabular font-mono text-[0.7rem] text-mut dark:border-white/8">{rows}</td>
                  <td className="border-b border-line px-4 py-2.5 text-right tabular font-mono text-[0.7rem] text-mut dark:border-white/8">{last}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-8 text-xs leading-relaxed text-mut">
        Real deployments gate this panel behind admin RBAC (not `is_demo`), and every
        button routes through `moderation_queue` so nothing is ever silently changed.{" "}
        <Link href="/" className="text-signal hover:underline">back to the front desk →</Link>
      </p>
    </main>
  );
}