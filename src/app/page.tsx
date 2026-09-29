import type { Metadata } from "next";
import Link from "next/link";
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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function Ticker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden border-y border-onyx-olive/40 bg-forest-depths py-2">
      <div className="ticker-track flex w-max gap-10 whitespace-nowrap px-4">
        {doubled.map((t, i) => (
          <span key={i} className="flex items-center gap-10 text-[13px] font-medium uppercase tracking-[0.08em] text-pale-fern">
            {t}
            <span aria-hidden className="text-electric-sprout">*</span>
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

const TRUST = ["Pulchowk", "KU", "St. Xavier's", "Aarambh", "IOE", "Pokhara U."];

function HeroMockup() {
  return (
    <div className="relative mx-auto mt-16 h-[340px] w-full max-w-[720px] sm:h-[420px] lg:absolute lg:right-0 lg:top-24 lg:mt-0 lg:h-[480px] lg:w-[58%]">
      <div className="mock-card absolute left-[8%] top-8 w-[78%] rotate-[-6deg] p-5 opacity-70 sm:p-6">
        <div className="mb-4 h-3 w-24 rounded-full bg-mist-green" />
        <div className="space-y-2">
          <div className="h-2.5 w-full rounded-full bg-bone-white" />
          <div className="h-2.5 w-4/5 rounded-full bg-bone-white" />
          <div className="h-2.5 w-3/5 rounded-full bg-bone-white" />
        </div>
      </div>
      <div className="mock-card absolute right-0 top-16 w-[82%] rotate-[5deg] p-5 opacity-85 sm:p-6">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-lichen-sage">Fee ledger</span>
          <span className="rounded-[20px] bg-sprout-wash px-3 py-1 text-[12px] font-medium text-moss-shadow">verified</span>
        </div>
        <div className="mt-4 h-2.5 w-full rounded-full bg-bone-white" />
        <div className="mt-2 h-2.5 w-2/3 rounded-full bg-bone-white" />
      </div>
      <div className="mock-card absolute bottom-0 left-[6%] w-[88%] rotate-[-3deg] p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-onyx-olive/10 pb-3">
          <p className="text-[13px] font-medium text-onyx-olive">Campus evidence</p>
          <span className="rounded-[20px] bg-sprout-wash px-3 py-1 text-[12px] font-medium text-moss-shadow">risk: low</span>
        </div>
        <div className="mt-4 space-y-3">
          <div className="rounded-[16px] border border-moss-shadow/20 px-4 py-3">
            <p className="text-[13px] leading-relaxed text-onyx-olive">
              Labs stay open past 9. Canteen momo is the only constant. Politics: quiet this semester.
            </p>
          </div>
          <div className="ml-8 rounded-[16px] bg-sprout-wash px-4 py-3">
            <p className="text-[13px] leading-relaxed text-moss-shadow">
              Sample n=42 · last 28 days · linked to 6 source quotes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <section className="relative -mt-20 overflow-hidden bg-forest-depths text-pure-white">
        <div className="sprout-orb -right-24 -top-32 h-[480px] w-[480px] sm:h-[560px] sm:w-[560px]" aria-hidden />
        <div className="sprout-orb -bottom-40 -left-24 h-[400px] w-[400px] opacity-30" aria-hidden />

        <div className="relative mx-auto max-w-[1200px] px-4 pb-20 pt-24 sm:px-6 md:pt-28 lg:pb-28">
          <Link
            href="/discussions"
            className="inline-flex items-center gap-2 rounded-full border border-lichen-sage px-4 py-1 text-[14px] font-normal text-pure-white"
          >
            brand-new event on <span className="text-electric-sprout">June 4</span>
            <span aria-hidden className="text-lichen-sage">›</span>
          </Link>

          <div className="relative mt-8 grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start">
            <div className="relative z-10 max-w-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <MicroLabel className="text-pale-fern">
                  <Asterisk className="mr-2" /> Nepal · student-sourced intelligence
                </MicroLabel>
                <Note className="text-sm text-pale-fern">not a consultancy. not a brochure.</Note>
              </div>

              <h1 className="display-1 mt-8 text-pure-white">
                Which college
                <br />
                is actually
                <br />
                <span className="text-electric-sprout">it?</span>
              </h1>

              <p className="mt-8 max-w-[560px] text-[18px] font-normal leading-[1.5] text-pale-fern">
                Everything students wish they knew before enrolling. Real answers about{" "}
                <span className="whitespace-nowrap">
                  <RotatingMeta />
                </span>{" "}
                come from people who live it — not the brochure. Powered by{" "}
                <span className="text-electric-sprout">Artificial Intelligence</span> that always cites its source.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/explore"
                  className="rounded-[28px] bg-electric-sprout px-5 py-2.5 text-[16px] font-medium text-onyx-olive transition-opacity hover:opacity-90"
                >
                  Explore colleges
                </Link>
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-[28px] border border-pure-white px-5 py-2.5 text-[16px] font-medium text-pure-white transition-colors hover:bg-pure-white/10"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
                    <path d="M3 1.5v9l8-4.5z" />
                  </svg>
                  How evidence works
                </Link>
              </div>

              <div className="mt-8">
                <HeroSearch />
              </div>
            </div>

            <HeroMockup />
          </div>

          <dl className="relative z-10 mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-[16px] border border-onyx-olive px-4 py-4">
                <dt className="text-[12px] tracking-wide text-pale-fern">{s.label}</dt>
                <dd className="mt-1 text-[24px] font-semibold tabular tracking-[-0.02em] text-pure-white">
                  <CountUp value={s.value} suffix={s.suffix} />
                  <span className="ml-1 align-middle text-[11px] font-normal uppercase tracking-widest text-lichen-sage">
                    {s.note}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="relative z-10 mt-16">
            <p className="text-center text-[14px] font-normal text-pale-fern">
              They put their trust in us, as do more than 100,000 users
            </p>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-8">
              {TRUST.map((name) => (
                <li key={name} className="text-[18px] font-medium tracking-[-0.02em] text-pure-white/50">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Ticker />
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
