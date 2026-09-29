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
    <section className="bg-pure-white">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 md:py-24">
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
                    ? "border-electric-sprout bg-electric-sprout text-onyx-olive"
                    : "border-mist-green bg-bone-white text-ink/75 hover:border-onyx-olive"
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
              className="zine-card flex flex-col justify-between rounded-[24px] border border-onyx-olive/10 bg-bone-white p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-mist-green pb-3">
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
                      d.stampTone === "signal" && "bg-sprout-wash text-moss-shadow",
                      d.stampTone === "good" && "bg-sprout-wash text-moss-shadow",
                      d.stampTone === "mixed" && "bg-bone-white text-moss-shadow"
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
                <div className="mt-3 rounded-[16px] border border-mist-green bg-pure-white p-2.5">
                  <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-electric-sprout">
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
                      className="rounded-[20px] border border-mist-green bg-pure-white px-2 py-0.5 text-[0.65rem] text-ink/70"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-5 flex items-center justify-between border-t border-mist-green pt-3">
                <Link
                  href={`/college/${d.collegeSlug}`}
                  className="text-[13px] font-medium text-electric-sprout hover:text-deep-verdant"
                >
                  View campus file →
                </Link>
                <Link
                  href="/contribute"
                  className="rounded-[20px] border border-mist-green px-2.5 py-1 text-[12px] font-medium uppercase tracking-wider text-mut transition-colors hover:border-onyx-olive hover:text-ink"
                >
                  + Add Take
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner to Invite Reviews */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[24px] border border-mist-green bg-sprout-wash p-6 text-center sm:flex-row sm:text-left">
          <div>
            <span className="stamp-badge">
              Student mic is open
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
            className="rounded-[28px] bg-electric-sprout px-6 py-2.5 text-[14px] font-medium text-onyx-olive transition-opacity hover:opacity-90"
          >
            Spill Your Review →
          </Link>
        </div>
      </div>
    </section>
  );
}
