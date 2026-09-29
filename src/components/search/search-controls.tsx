"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TYPES = [
  { id: "college", label: "Colleges" },
  { id: "university", label: "Universities" },
  { id: "program", label: "Programs" },
] as const;

const CITIES = [
  { id: "", label: "All cities" },
  { id: "kathmandu", label: "Kathmandu Valley" },
  { id: "pokhara", label: "Pokhara" },
  { id: "outside", label: "Outside the valley" },
] as const;

const NEEDS = [
  { id: "teach", label: "Teaching", value: "teaching" },
  { id: "ne_labs", label: "Labs", value: "labs" },
  { id: "ne_fees", label: "Lower fees", value: "fees" },
  { id: "ne_att", label: "Attendance", value: "attendance" },
  { id: "ne_int", label: "Internships", value: "internships" },
  { id: "ne_cam", label: "Campus life", value: "campus" },
  { id: "ne_adm", label: "Admin", value: "admin" },
  { id: "ne_pre", label: "Low pressure", value: "pressure" },
] as const;

export function SearchControls({ initial }: { initial: { q: string; type: string; city: string; need: string } }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(initial.q);

  const push = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!patch.q) next.delete("q");
    router.replace(`/search?${next.toString()}`);
  };

  return (
    <div className="space-y-5">
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mut">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && push({ q })}
          placeholder="Try “CSIT under 10 lakh”, “good labs”, “Chautari”…"
          aria-label="Search colleges, programs and universities"
          autoFocus
          className="w-full rounded-sm border border-line bg-surface py-3.5 pl-12 pr-4 text-[1.05rem] outline-none placeholder:text-mut focus:border-signal dark:border-white/15 dark:bg-night-2 dark:text-cream"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => push({ type: t.id, q: q.split(" ").pop() === t.id ? q : `${q} ${t.id}` })}
            className={cn(
              "rounded-pill border px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest transition-colors",
              initial.type === t.id
                ? "border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night"
                : "border-line text-mut hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-line py-3.5 dark:border-white/10">
        <span className="microlabel">city</span>
        {CITIES.map((c) => (
          <button
            key={c.id || "all"}
            type="button"
            onClick={() => push({ city: c.id })}
            className={cn(
              "text-sm transition-colors",
              initial.city === c.id ? "font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 dark:text-cream" : "text-mut hover:text-ink dark:hover:text-cream",
            )}
          >
            {c.label}
          </button>
        ))}
        <span className="microlabel ml-auto">what matters to you</span>
        {NEEDS.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => push({ need: n.value })}
            className={cn(
              "text-sm transition-colors",
              initial.need === n.value ? "rounded-pill border border-signal bg-signal/10 px-2 text-signal" : "text-mut hover:text-ink dark:hover:text-cream",
            )}
          >
            {n.label}
          </button>
        ))}
      </div>
    </div>
  );
}