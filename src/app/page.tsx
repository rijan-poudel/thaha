import type { Metadata } from "next";
import { TICKER_ITEMS } from "@/lib/data/live";
import { HeroSearch, RotatingMeta } from "@/components/home/hero-search";
import { TrendingSection } from "@/components/home/trending";
import { CollegePulse } from "@/components/home/pulse";
import { ExploreSection } from "@/components/home/explore";
import { SignalsSection } from "@/components/home/signals";
import { CompareInvite } from "@/components/home/compare-invite";
import { Manifesto } from "@/components/home/manifesto";
import { CampusVibeRadar } from "@/components/home/campus-vibe-radar";
import { CountUp } from "@/components/ui/metrics";
import { MicroLabel, Note, Asterisk } from "@/components/design/primitives";

// The root layout deliberately declares no `alternates.canonical` (it would be
// inherited by every child and point them all at "/"), so the homepage states
// its own.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function Ticker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden border-b border-ink/10 bg-paper-2 py-2 dark:border-white/10 dark:bg-night-2">
      <div className="ticker-track flex w-max gap-10 whitespace-nowrap px-4">
        {doubled.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink/70 dark:text-cream/70">
            {t}
            <span aria-hidden className="text-signal">✳</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const STATS = [
  { value: 1400, suffix: "+", label: "campuses indexed", note: "demo scale" },
  { value: 87, suffix: "k", label: "student experiences", note: "demo scale" },
  { value: 28, suffix: "d", label: "trend windows", note: "rolling" },
  { value: 40, suffix: "+", label: "evidence dimensions", note: "per college" },
];

export default function Home() {
  return (
    <main>
      <Ticker />

      {/* ---------- hero ---------- */}
      <section className="border-b border-line dark:border-white/10">
        <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 md:pt-20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MicroLabel tone="ink">
              <Asterisk className="mr-2" /> Nepal · student-sourced intelligence
            </MicroLabel>
            <Note className="text-sm">not a consultancy. not a brochure.</Note>
          </div>

          <h1 className="display-1 mt-8 max-w-5xl">
            Which college
            <br />
            is actually
            <br />
            <span className="relative inline-block text-signal">
              worth it?
              <span className="note absolute -right-8 top-0 hidden text-2xl normal-case tracking-normal sm:inline" aria-hidden>
                ✳
              </span>
            </span>
          </h1>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
            <div className="max-w-xl">
              <p className="text-lg leading-relaxed text-ink/80 dark:text-cream/80">
                Everything students wish they knew before enrolling. Real answers about{" "}
                <span className="whitespace-nowrap">
                  <RotatingMeta />
                </span>{" "}
                come from the people who live it — not the brochure.
              </p>
              <div className="mt-7">
                <HeroSearch />
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-line sm:grid-cols-4 dark:border-white/10">
                {STATS.map((s) => (
                  <div key={s.label} className="bg-surface px-4 py-4 dark:bg-night-2">
                    <dt className="order-last text-[0.68rem] tracking-wide text-mut">{s.label}</dt>
                    <dd className="text-2xl font-extrabold tabular text-ink dark:text-cream">
                      <CountUp value={s.value} suffix={s.suffix} />
                      <span className="ml-1 align-middle font-mono text-[0.55rem] uppercase tracking-widest text-mut">
                        {s.note}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* right rail — trust manual */}
            <aside className="border-l border-line pl-6 lg:border-0 lg:border-l dark:border-white/10">
              <p className="microlabel mb-4">Before you trust a number here</p>
              <ul className="space-y-3 text-sm leading-relaxed text-ink/75 dark:text-cream/80">
                <li className="flex gap-2.5">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-good" />
                  Official facts and verified-student experience are always labelled apart from opinions.
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-signal" />
                  Every AI summary links to the evidence it came from. No exceptions.
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-mixed" />
                  We show sample sizes, dates, and our own uncertainty.
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-line dark:bg-white/20" />
                  No universal score, no page-one ranking that a college paid to top.
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <TrendingSection />
      <CampusVibeRadar />
      <CollegePulse />
      <ExploreSection />
      <SignalsSection />
      <CompareInvite />
      <Manifesto />
    </main>
  );
}