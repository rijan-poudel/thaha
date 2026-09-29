import Link from "next/link";
import { collegePulse, getCollege } from "@/lib/data/db";
import { SectionHead } from "@/components/design/primitives";

/** College IDs — resolved with getCollege, not getCollegeBySlug. */
const VS = ["aarambh", "chautari"];

export function CompareInvite() {
  const colleges = VS.map((id) => getCollege(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  if (colleges.length < 2) return null;

  return (
    <section className="bg-pure-white">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 md:py-24">
        <SectionHead
          index="05"
          label="Compare"
          title={
            <>
              Stop comparing in your head.
            </>
          }
          note="Not a winner-picker. A difference-revealer — put two colleges side by side and let the gaps talk."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
          {colleges.map((c, i) => {
            const pulse = collegePulse(c.id);
            const top = pulse.slice(0, 3);
            return (
              <Link
                key={c.id}
                href={`/compare?colleges=${VS.join(",")}`}
                className="group relative overflow-hidden rounded-[24px] border border-onyx-olive/15 bg-bone-white p-6 transition-colors hover:border-electric-sprout/50"
              >
                {i === 0 && (
                  <span className="absolute left-0 top-0 h-full w-1.5 bg-electric-sprout" aria-hidden />
                )}
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="microlabel mb-1">{c.city} · {c.shortName}</p>
                    <h3 className="display-3">{c.name}</h3>
                  </div>
                  <span className="font-mono text-[0.62rem] tracking-widest text-mut">
                    {i === 0 ? "college A" : "college B"}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {top.map((p) => (
                    <li key={p.id} className="leader">
                      <span className="leader-label text-sm text-ink/80 dark:text-cream/80">{p.label}</span>
                      <span className="leader-dots" />
                      <span className="tabular text-sm font-semibold text-ink dark:text-cream">{p.score}</span>
                    </li>
                  ))}
                  {/* a <span>, not a <button>: this whole card is one link, and
                      interactive content nested inside an <a> is invalid HTML
                      and unreachable for keyboard users. */}
                  <span className="microlabel mt-3 block w-full border-t border-mist-green pt-3 text-right text-electric-sprout group-hover:text-ink">
                    compare all {pulse.length} dimensions →
                  </span>
                </ul>
              </Link>
            );
          })}

          <div className="hidden place-items-center lg:grid">
            <span className="grid size-16 place-items-center rounded-full bg-electric-sprout font-display text-2xl font-bold text-onyx-olive">
              vs
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}