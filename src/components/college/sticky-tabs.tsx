"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const COLLEGE_TABS = [
  { id: "summary", label: "Summary" },
  { id: "pulse", label: "Pulse" },
  { id: "saying", label: "Students say" },
  { id: "wish", label: "Wish I knew" },
  { id: "reality", label: "Claim vs reality" },
  { id: "timeline", label: "Timeline" },
  { id: "programs", label: "Programs & fees" },
  { id: "reviews", label: "Reviews" },
  { id: "discuss", label: "Discuss" },
];

export function StickyTabs({ active }: { active?: string }) {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState(active);

  useEffect(() => {
    const onScroll = () => {
      // show a slim bar once the hero is scrolled past
      setVisible(window.scrollY > 340);
      // cheap scroll-spy using hash markers
      let found = COLLEGE_TABS[0]?.id;
      for (const t of COLLEGE_TABS) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top < 140) found = t.id;
      }
      setCurrent(found);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "sticky top-14 z-40 border-b border-line bg-paper/90 backdrop-blur-md transition-all dark:border-white/10 dark:bg-night/85",
        visible ? "opacity-100" : "opacity-0",
      )}
      aria-hidden={!visible}
    >
      <div className="no-scrollbar mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6">
        {COLLEGE_TABS.map((t) => {
          const isCurrent = current === t.id;
          return (
            <Link
              key={t.id}
              href={`#${t.id}`}
              className={cn(
                "relative shrink-0 px-3.5 py-3 text-[0.82rem] font-medium transition-colors",
                isCurrent ? "text-ink dark:text-cream" : "text-mut hover:text-ink dark:hover:text-cream",
              )}
            >
              {t.label}
              {isCurrent && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute inset-x-2 bottom-0 h-0.5 bg-signal"
                />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}