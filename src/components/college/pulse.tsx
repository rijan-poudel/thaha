"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { PulseEntry } from "@/lib/data/db";
import { CountUp, DeltaBadge } from "@/components/ui/metrics";
import { cn } from "@/lib/utils";

export function PulseBlock({ pulse, responseBase, updated }: { pulse: PulseEntry[]; responseBase: number; updated: string }) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="font-mono text-[0.66rem] tracking-wide text-mut">
          based on {responseBase} verified responses · updated {updated}
        </p>
        <p className="font-mono text-[0.66rem] tracking-wide text-mut">0–100 · not one single score</p>
      </div>

      <div className="grid gap-px overflow-hidden border border-line sm:grid-cols-2 lg:grid-cols-4 dark:border-white/12">
        {pulse.map((p) => {
          const isActive = active === p.id;
          return (
            <button
              type="button"
              key={p.id}
              onClick={() => setActive(isActive ? null : p.id)}
              onMouseEnter={() => setActive(p.id)}
              onMouseLeave={() => setActive(null)}
              className={cn(
                "group relative flex min-h-[9.5rem] flex-col justify-between bg-surface p-5 text-left transition-colors dark:bg-night-2",
                isActive && "bg-paper-2 dark:bg-night-3",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium text-ink/80 dark:text-cream/80">{p.label}</span>
                <DeltaBadge n={p.trend} />
              </div>

              <div>
                <div className="text-4xl font-extrabold tabular tracking-tight text-ink dark:text-cream">
                  <CountUp value={p.score} />
                  <span className="ml-0.5 align-top text-base font-semibold text-mut">/100</span>
                </div>

                <div className="relative mt-3 h-[5px] w-full overflow-hidden rounded-sm bg-line/70 dark:bg-white/10">
                  <motion.div
                    key={p.id}
                    initial={{ width: 0 }}
                    animate={{ width: `${p.score}%` }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className={cn("h-full", p.score >= 70 ? "bg-good" : p.score >= 45 ? "bg-mixed" : "bg-bad")}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between font-mono text-[0.62rem] tracking-wide text-mut">
                  <span>{p.count} responses</span>
                  <span className={cn("h-0 overflow-hidden transition-all", isActive && "h-3 text-signal")}>view dimension breakdown ↓</span>
                </div>
              </div>

              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="border-t border-line pt-3 text-sm leading-relaxed text-mut dark:border-white/10"
                  >
                    {breakdownFor(p.id)}
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function breakdownFor(key: string): string {
  const map: Record<string, string> = {
    teaching: "Teacher attendance, clarity, assignments, feedback, class cancellations.",
    labs: "Lab equipment quality and hands-on practical learning.",
    internet: "Wi-Fi reliability, electricity, and backup power during outages.",
    admin: "Responsiveness, timetable, exam comms, results, fee transparency.",
    facilities: "Classrooms, library, washrooms, water, canteen, sports, parking.",
    career: "Internships, counselling, industry exposure, placements, networking.",
    campusLife: "Clubs, events, social scene, safety, politics, inclusivity.",
    value: "What you pay versus what comes back — fees, placements, pressure.",
  };
  return map[key] ?? "Dimension breakdown.";
}