import type { Metadata } from "next";
import Link from "next/link";
import { COLLEGES } from "@/lib/data/colleges";
import { collegeStats, storageMode } from "@/lib/store";
import { ModeNote } from "@/components/mode-note";

export const metadata: Metadata = {
  title: "the wall — every college",
  description:
    "Every college wall on thaha: anonymous, verified-student posts with mood weather, felt counts, and zero brochures.",
  alternates: { canonical: "/colleges" },
};

// live counters — never prerender
export const dynamic = "force-dynamic";

export default async function CollegesPage() {
  const stats = await collegeStats();
  const bySlug = new Map(stats.map((s) => [s.college, s]));

  return (
    <div className="mx-auto max-w-[1140px] px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display display-1">The wall</h1>
          <p className="meta mt-2 max-w-[38rem]">
            Every college has one. Eight demo campuses for now — the walls reset{" "}
            {storageMode() === "supabase" ? "never" : "when the server restarts"}.
          </p>
        </div>
        <ModeNote />
      </div>

      <ul className="mt-10 space-y-3">
        {COLLEGES.map((c) => {
          const s = bySlug.get(c.slug);
          return (
            <li key={c.slug}>
              <Link
                href={`/colleges/${c.slug}`}
                className="card block !rounded-2xl px-6 py-5 no-underline transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h2 className="text-[1.25rem] font-bold tracking-[-0.01em]">{c.name}</h2>
                  <span className="meta">
                    {s?.count ?? 0} posts · {s?.felt ?? 0} felt
                  </span>
                </div>
                <p className="meta mt-1">
                  {c.city} · {c.university} · est. {c.established} · {c.kind.join(" + ")}
                </p>
                <p className="mt-2.5 max-w-[46rem] text-[0.95rem] leading-relaxed text-fg/80">{c.blurb}</p>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="meta mt-8 max-w-[38rem]">
        Your college missing? It&apos;s a demo wall — eight fictional campuses carry the voice
        until the real ones show up.
      </p>
    </div>
  );
}
