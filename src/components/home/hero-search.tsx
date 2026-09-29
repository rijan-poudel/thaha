"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SearchPalette, type SearchPaletteHandle } from "@/components/search/search-palette";

const EXAMPLES = [
  "Islington College",
  "Kathmandu University",
  "BSc CSIT",
  "Computer Engineering",
  "Pokhara",
  "BBA under 8 lakh",
  "good labs",
];

export function HeroSearch() {
  const [index, setIndex] = useState(0);
  const paletteRef = useRef<SearchPaletteHandle>(null);

  useEffect(() => {
    // JS timers are invisible to the `prefers-reduced-motion` CSS block, so the
    // rotation has to opt out here or it keeps cycling for users who asked for
    // stillness. Every example stays clickable either way.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % EXAMPLES.length), 2400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative">
      <div className="absolute left-5 top-1/2 z-10 -translate-y-1/2 text-lichen-sage">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.2-3.2" />
        </svg>
      </div>
      <SearchPalette ref={paletteRef} variant="bar" enableShortcut />
      {/* rotated example hints below the field */}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-pale-fern">
        <span className="text-[12px] font-medium uppercase tracking-[0.08em]">Try</span>
        {EXAMPLES.map((e, i) => (
          <span key={e} className="flex items-center gap-2">
            {i > 0 && <span className="text-lichen-sage/50">·</span>}
            <button
              type="button"
              onClick={() => paletteRef.current?.open(e)}
              className={
                i === index
                  ? "font-medium text-pure-white underline decoration-electric-sprout decoration-2 underline-offset-4"
                  : "text-pale-fern hover:text-pure-white"
              }
            >
              {e}
            </button>
          </span>
        ))}
      </div>

      {/* Quick discovery vibe pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-electric-sprout">
          Quick radar
        </span>
        {[
          { label: "🔥 Pulchowk vs KU", query: "pulchowk" },
          { label: "💻 Top CSIT & Computing", query: "CSIT" },
          { label: "💰 Under 6 Lakhs", query: "under 6 lakh" },
          { label: "🏔️ Pokhara Campuses", query: "Pokhara" },
          { label: "🥟 Best Canteen Food", query: "canteen" },
          { label: "🕊️ Zero Politics", query: "peaceful" },
        ].map((pill) => (
          <button
            key={pill.label}
            type="button"
            onClick={() => paletteRef.current?.open(pill.query)}
            className="rounded-[20px] border border-lichen-sage/50 bg-transparent px-3 py-1 text-[12px] font-medium text-pale-fern transition-colors hover:border-electric-sprout hover:text-electric-sprout"
          >
            {pill.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function RotatingMeta() {
  const words = ["the labs", "the crowd", "the teaching", "the fee politics", "the 7 AM life"];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % words.length), 2600);
    return () => clearInterval(t);
  }, [words.length]);
  return (
    <span className="relative inline-flex h-[1.2em] min-w-[7em] justify-center gap-1 align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="note whitespace-nowrap text-[0.78em] normal-case text-signal"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}