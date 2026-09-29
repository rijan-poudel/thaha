"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionHead } from "@/components/design/primitives";
import { cn } from "@/lib/utils";

interface VibeCard {
  id: string;
  collegeSlug: string;
  collegeName: string;
  city: string;
  program: string;
  stamp: string;
  stampTone: "signal" | "good" | "mixed";
  hotTake: string;
  wishIKnew: string;
  tags: string[];
  dimensions: { name: string; score: 1 | 0 | -1 }[];
  category: "tech" | "engineering" | "management" | "outside";
}

const VIBE_DISPATCHES: VibeCard[] = [
  {
    id: "v1",
    collegeSlug: "pulchowk-campus",
    collegeName: "Pulchowk Campus (IOE)",
    city: "Lalitpur",
    program: "Computer Engineering",
    stamp: "CAMPUS LEGEND 🏆",
    stampTone: "good",
    hotTake: "The entrance exam hype is real, but once inside, 80% of your real learning happens at 11 PM with peers on Discord, not in the 7 AM lecture hall.",
    wishIKnew: "Canteen momo is the only constant in life; prepare for the IOE semester exam slaughter.",
    tags: ["Legendary Peers 🧑‍💻", "Zero Politics Disruption 🕊️", "Brutal Exams 💀"],
    dimensions: [
      { name: "Peers", score: 1 },
      { name: "Exams", score: -1 },
      { name: "Canteen", score: 1 },
    ],
    category: "engineering",
  },
  {
    id: "v2",
    collegeSlug: "aarambh-college-of-computing",
    collegeName: "Aarambh College of Computing",
    city: "Sanepa, Lalitpur",
    program: "BSc CSIT",
    stamp: "TEA CONFIRMED ☕",
    stampTone: "signal",
    hotTake: "Coding clubs and hackathon culture are actually alive here. But whoever designed the motorbike parking lot deserves a special place in traffic hell.",
    wishIKnew: "Reach campus by 6:45 AM if you don't want your bike parked in another ward.",
    tags: ["Active Hackathons 💻", "Tight Parking 🛵", "Helpful Seniors 🤝"],
    dimensions: [
      { name: "Labs", score: 1 },
      { name: "Parking", score: -1 },
      { name: "Community", score: 1 },
    ],
    category: "tech",
  },
  {
    id: "v3",
    collegeSlug: "kathmandu-university",
    collegeName: "Kathmandu University (KU)",
    city: "Dhulikhel",
    program: "Computer Science",
    stamp: "SERENE REALITY 🌲",
    stampTone: "good",
    hotTake: "The Dhulikhel pine breeze heals academic trauma. Timely calendar with zero strike delays, though missing the 4 PM bus back to Kathmandu is high stakes.",
    wishIKnew: "Buy warm winter jackets early — Dhulikhel mornings hit different in December.",
    tags: ["Timely Exams ⏱️", "Scenic Campus 🏔️", "Bus Commute Grind 🚌"],
    dimensions: [
      { name: "Timetable", score: 1 },
      { name: "Campus Life", score: 1 },
      { name: "Commute", score: -1 },
    ],
    category: "tech",
  },
  {
    id: "v4",
    collegeSlug: "chautari-institute-of-management",
    collegeName: "Chautari Institute of Management",
    city: "Putalisadak, Kathmandu",
    program: "BBA (PU)",
    stamp: "UNPOPULAR OPINION 🌶️",
    stampTone: "mixed",
    hotTake: "Brochure boasts corporate networking, but half the presentations are recycled slide decks. The rooftop cafe discussions are 10x more valuable than class.",
    wishIKnew: "Negotiate your scholarship terms in writing before signing the admission slip.",
    tags: ["Rooftop Cafe ☕", "Dress Code 👔", "Fee Transparency 💸"],
    dimensions: [
      { name: "Networking", score: 1 },
      { name: "Teaching", score: 0 },
      { name: "Admin", score: -1 },
    ],
    category: "management",
  },
  {
    id: "v5",
    collegeSlug: "himal-engineering-college",
    collegeName: "Himalaya College of Engineering",
    city: "Chyasal, Patan",
    program: "Civil Engineering",
    stamp: "HONEST TAKE 📐",
    stampTone: "signal",
    hotTake: "Faculty actually shows up on time and lab survey equipment isn't broken antiques. Cafeteria seating during lunch rush is basically Hunger Games.",
    wishIKnew: "Pick your lab survey group partners wisely on day one — you'll be married to them all semester.",
    tags: ["Working Labs 🛠️", "Crowded Lunch 🥟", "Accessible Location 📍"],
    dimensions: [
      { name: "Labs", score: 1 },
      { name: "Cafeteria", score: -1 },
      { name: "Faculty", score: 1 },
    ],
    category: "engineering",
  },
  {
    id: "v6",
    collegeSlug: "pokhara-engineering-college",
    collegeName: "Gandaki College of Engineering & Science",
    city: "Pokhara",
    program: "Software Engineering",
    stamp: "OUTSIDE VALLEY GEM 💎",
    stampTone: "good",
    hotTake: "You escape the Kathmandu dust and exorbitant room rent arms race. Quiet lakeside study spots and focused engineering crowd.",
    wishIKnew: "Renting near campus is cheaper than Kathmandu, but night transport shuts down early.",
    tags: ["Lake City Vibe 🌊", "Affordable Living 💰", "No Strike Culture 🕊️"],
    dimensions: [
      { name: "Environment", score: 1 },
      { name: "Cost", score: 1 },
      { name: "Nightlife", score: -1 },
    ],
    category: "outside",
  },
];

export function CampusVibeRadar() {
  const [filter, setFilter] = useState<"all" | "tech" | "engineering" | "management" | "outside">("all");

  const dispatches = filter === "all"
    ? VIBE_DISPATCHES
    : VIBE_DISPATCHES.filter((d) => d.category === filter);

  return (
    <section className="border-b border-line dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHead
            index="02"
            label="Campus Vibe Radar"
            title={
              <>
                Unfiltered <span className="text-signal">hot-takes</span> from the ground
              </>
            }
            note="What students whisper in canteens and corridors — no marketing fluff."
          />

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 self-start md:self-end">
            {([
              { id: "all", label: "All Dispatches" },
              { id: "tech", label: "Tech & CSIT 💻" },
              { id: "engineering", label: "Engineering 🛠️" },
              { id: "management", label: "Management 📈" },
              { id: "outside", label: "Outside Valley 🏔️" },
            ] satisfies { id: "all" | "tech" | "engineering" | "management" | "outside"; label: string }[]).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "rounded-pill border px-3 py-1 text-xs font-medium transition-all",
                  filter === tab.id
                    ? "border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night"
                    : "border-line bg-surface text-ink/75 hover:border-ink dark:border-white/15 dark:bg-night-2 dark:text-cream/80"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dispatch Cards Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {dispatches.map((d) => (
            <div
              key={d.id}
              className="zine-card tape-strip flex flex-col justify-between rounded-md border border-line bg-surface p-5 shadow-xs transition-all dark:border-white/10 dark:bg-night-2"
            >
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-line pb-3 dark:border-white/10">
                  <div>
                    <h3 className="text-sm font-bold text-ink dark:text-cream">
                      {d.collegeName}
                    </h3>
                    <p className="font-mono text-[0.65rem] text-mut">
                      {d.city} · {d.program}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "stamp-badge shrink-0 text-[0.6rem]",
                      d.stampTone === "signal" && "border-signal text-signal",
                      d.stampTone === "good" && "border-good text-good",
                      d.stampTone === "mixed" && "border-mixed text-mixed"
                    )}
                  >
                    {d.stamp}
                  </span>
                </div>

                {/* Hot take quote */}
                <div className="mt-3.5">
                  <p className="text-[0.84rem] leading-relaxed text-ink/90 dark:text-cream/90">
                    &ldquo;{d.hotTake}&rdquo;
                  </p>
                </div>

                {/* Wish I Knew callout */}
                <div className="mt-3 rounded-sm border border-line/70 bg-paper/90 p-2.5 dark:border-white/10 dark:bg-night/70">
                  <span className="font-mono text-[0.58rem] font-bold uppercase tracking-wider text-signal">
                    Wish I knew:
                  </span>
                  <p className="note mt-0.5 text-xs text-ink/80 dark:text-cream/80">
                    &ldquo;{d.wishIKnew}&rdquo;
                  </p>
                </div>

                {/* Tags */}
                <div className="mt-3.5 flex flex-wrap gap-1">
                  {d.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-pill border border-line/60 bg-paper-2/60 px-2 py-0.5 text-[0.65rem] text-ink/70 dark:border-white/10 dark:bg-night dark:text-cream/70"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-5 flex items-center justify-between border-t border-line/50 pt-3 dark:border-white/10">
                <Link
                  href={`/college/${d.collegeSlug}`}
                  className="font-mono text-[0.68rem] font-semibold text-signal underline underline-offset-4 hover:text-signal-deep"
                >
                  View campus file →
                </Link>
                <Link
                  href="/contribute"
                  className="rounded-pill border border-line px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-wider text-mut transition-colors hover:border-ink hover:text-ink dark:border-white/15 dark:hover:text-cream"
                >
                  + Add Take
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner to Invite Reviews */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-md border border-dashed border-signal/40 bg-signal/5 p-6 text-center sm:flex-row sm:text-left dark:border-signal/30">
          <div>
            <span className="stamp-badge border-signal text-signal">
              ☕ Student Mic Is Open
            </span>
            <h4 className="mt-2 text-base font-bold text-ink dark:text-cream">
              Know something students should know before paying admission fees?
            </h4>
            <p className="mt-0.5 text-xs text-mut">
              Take 2 minutes to drop your review. Interactive sliders, vibe tags, zero boring paperwork.
            </p>
          </div>
          <Link
            href="/contribute"
            className="rounded-pill bg-signal px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-signal-deep hover:shadow-md"
          >
            Spill Your Review →
          </Link>
        </div>
      </div>
    </section>
  );
}
