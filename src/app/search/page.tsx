import type { Metadata } from "next";
import Link from "next/link";
import type { College } from "@/lib/data/types";
import { getUniversity, collegePulse, metricsFor, searchEntities } from "@/lib/data/db";
import { collegeById } from "@/lib/data/colleges";
import { SearchControls } from "@/components/search/search-controls";
import { MicroLabel } from "@/components/design/primitives";

export const metadata: Metadata = { title: "Search the record", robots: { index: false, follow: true } };

const CITY_MATCH = {
  kathmandu: (c: College) => ["Kathmandu", "Lalitpur", "Bhaktapur"].includes(c.city),
  pokhara: (c: College) => c.city === "Pokhara",
  outside: (c: College) => !["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara"].includes(c.city),
} as const;

const NEED_DIMS: Record<string, string[]> = {
  teaching: ["teacherAttendance", "teacherClarity", "assignmentFeedback", "practicalLearning"],
  labs: ["labs", "practicalLearning"],
  fees: ["feeTransparency", "placementAssistance"],
  attendance: ["teacherAttendance", "classCancellations", "academicPressure"],
  internships: ["internships", "careerCounseling", "industryExposure", "placementAssistance", "networking"],
  campus: ["clubs", "events", "socialEnvironment", "safety"],
  admin: ["adminResponsiveness", "feeTransparency", "resultDelays", "complaintHandling"],
  pressure: ["academicPressure", "resultDelays"],
};

function needScore(collegeId: string, need: string) {
  const dims = NEED_DIMS[need];
  if (!dims) return null;
  const m = metricsFor(collegeId);
  const matched = m.scores.filter((s) => dims.includes(s.dimensionId));
  if (!matched.length) return null;
  return Math.round(matched.reduce((a, s) => a + s.score, 0) / matched.length);
}

async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const type = typeof sp.type === "string" ? sp.type : "";
  const city = typeof sp.city === "string" ? sp.city : "";
  const need = typeof sp.need === "string" ? sp.need : "";

  const entities = searchEntities(q, 40);
  const filtered = entities.filter((e) => !type || e.type === type);

  let collegeResults = filtered.filter((e) => e.type === "college");
  if (city && CITY_MATCH[city as keyof typeof CITY_MATCH]) {
    collegeResults = collegeResults.filter((e) => {
      const c = collegeById(e.id);
      return c && CITY_MATCH[city as keyof typeof CITY_MATCH](c);
    });
  }
  if (need) {
    collegeResults = [...collegeResults].sort((a, b) => (needScore(b.id, need) ?? 0) - (needScore(a.id, need) ?? 0));
  }

  const groups = [
    { type: "college", label: "Colleges", items: collegeResults },
    { type: "university", label: "Universities", items: filtered.filter((e) => e.type === "university") },
    { type: "program", label: "Programs", items: filtered.filter((e) => e.type === "program") },
  ].filter((g) => g.items.length);

  return (
    <main>
      <div className="border-b border-line bg-paper-2 dark:border-white/10 dark:bg-night-2">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <MicroLabel tone="signal">
            <span aria-hidden className="mr-1.5">✳</span> search the record
          </MicroLabel>
          <h1 className="display-3 mt-2">What are you hunting for?</h1>
          <div className="mt-6">
            <SearchControls key={`${q}|${type}|${city}|${need}`} initial={{ q, type, city, need }} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[0.62rem] tracking-wide text-mut">
            {need && <span className="rounded-pill border border-signal/40 bg-signal/10 px-2 py-0.5 text-signal">sorted by: needs {need.replace("-", " ")}</span>}
            {city && <span>filtered: {city}</span>}
            <span className="ml-auto">{groups.reduce((a, g) => a + g.items.length, 0)} matches</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {!groups.length && (
          <div className="border border-dashed border-line p-8 text-center dark:border-white/22">
            <p className="text-lg font-semibold text-ink dark:text-cream">Nothing matched “{q}”</p>
            <p className="mt-2 text-sm leading-relaxed text-mut">
              The demo index only holds eight colleges. Try “CSIT”, “labs”, “Chautari”, or drop the filters.
            </p>
          </div>
        )}

        {groups.map((g) => (
          <section key={g.type} className="mb-12">
            <h2 className="microlabel mb-3 border-b border-line pb-2 dark:border-white/10">
              {g.label} · {g.items.length}
            </h2>
            <div className="grid gap-4">
              {g.items.map((e) => {
                if (e.type === "college") {
                  const c = collegeById(e.id);
                  const uni = c ? getUniversity(c.universityId) : undefined;
                  const pulse = c ? collegePulse(c.id) : [];
                  const match = need ? needScore(e.id, need) : null;
                  return (
                    <Link
                      key={e.id}
                      href={e.href}
                      className="group flex items-center justify-between gap-4 border border-line bg-surface p-5 transition-colors hover:border-signal dark:border-white/12 dark:bg-night-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[1.05rem] font-bold text-ink group-hover:text-signal dark:text-cream">
                          {e.title}
                        </p>
                        <p className="mt-1 truncate text-sm text-mut">{e.subtitle}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.6rem] tracking-wide text-mut">
                          {pulse.slice(0, 3).map((p) => (
                            <span key={p.id} className="flex items-center gap-1">
                              <span className={p.score >= 70 ? "text-good" : p.score >= 45 ? "text-mixed" : "text-bad"}>{p.score}</span>
                              <span className="text-mut">{p.label}</span>
                            </span>
                          ))}
                        </div>
                        {uni && <p className="mt-1 text-[0.7rem] text-mut">{uni.shortName} · {c?.city}</p>}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        {match != null && (
                          <MicroLabel tone="signal">needs match {match}</MicroLabel>
                        )}
                        <span className="text-mut transition-transform group-hover:translate-x-1">→</span>
                      </div>
                    </Link>
                  );
                }
                return (
                  <Link
                    key={e.id}
                    href={e.href}
                    className="group flex items-center justify-between gap-4 border border-line bg-surface p-5 transition-colors hover:border-signal dark:border-white/12 dark:bg-night-2"
                  >
                    <div>
                      <p className="text-[1.05rem] font-bold text-ink group-hover:text-signal dark:text-cream">{e.title}</p>
                      <p className="mt-1 text-sm text-mut">{e.subtitle}</p>
                    </div>
                    <span className="text-mut transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {!q && (
          <div className="mt-6 border-t border-line pt-6 dark:border-white/10">
            <p className="microlabel mb-3">Trending searches</p>
            <div className="flex flex-wrap gap-2">
              {["csit under 10 lakh", "colleges with good labs", "bba kathmandu", "relaxed attendance", "be computer fees"].map((t) => (
                <Link
                  key={t}
                  href={`/search?q=${encodeURIComponent(t)}`}
                  className="rounded-pill border border-line px-3 py-1.5 text-[0.78rem] font-medium text-mut transition-colors hover:border-signal hover:text-signal dark:border-white/15"
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default SearchPage;