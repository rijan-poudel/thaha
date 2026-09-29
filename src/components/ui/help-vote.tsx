"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

/** A satisfying tiny reaction on a review/thread. */
export function HelpVote({
  initial,
  className,
}: {
  initial: number;
  className?: string;
}) {
  const [voted, setVoted] = useState(false);
  const [count, setCount] = useState(initial);
  const [burst, setBurst] = useState(0);

  const onClick = () => {
    if (voted) return;
    setVoted(true);
    setCount((c) => c + 1);
    setBurst((b) => b + 1);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={voted}
      aria-pressed={voted}
      className={cn(
        "group relative inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-mono text-[0.65rem] tracking-wide transition-all",
        voted
          ? "border-signal bg-signal text-paper"
          : "border-line text-mut hover:border-signal hover:text-signal dark:border-white/15 dark:hover:border-signal",
        className,
      )}
    >
      <span aria-hidden className="text-sm leading-none">↑</span>
      {count}
      <span className="sr-only">{voted ? "marked helpful" : "mark helpful"}</span>
      <AnimatePresence>
        {burst > 0 && (
          <motion.svg
            key={burst}
            aria-hidden
            width="72"
            height="72"
            viewBox="0 0 72 72"
            initial={{ opacity: 0.8, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.8, y: -6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 text-signal"
          >
            <path d="M36 6c8 14 22 18 22 18s-14 4-22 18C28 28 14 24 14 24S28 20 36 6Z" fill="currentColor" opacity="0.9" />
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
  );
}