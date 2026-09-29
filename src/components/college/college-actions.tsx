"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

function ActionButton({
  onClick,
  active,
  activeLabel,
  label,
  icon,
  activeTone = "signal",
}: {
  onClick: () => void;
  active: boolean;
  activeLabel: string;
  label: string;
  icon?: React.ReactNode;
  activeTone?: "signal" | "good";
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-pill border px-3.5 text-sm font-medium transition-all",
        active
          ? "border-transparent text-paper " + (activeTone === "signal" ? "bg-signal" : "bg-good")
          : "border-line text-ink/75 hover:border-ink hover:text-ink dark:border-white/15 dark:text-cream/80 dark:hover:border-cream",
      )}
    >
      {icon}
      {active ? activeLabel : label}
    </motion.button>
  );
}

export function CollegeActions({ slug, name }: { slug: string; name: string }) {
  const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${location.origin}/college/${slug}`;
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href="/contribute"
        className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-signal bg-signal px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-signal-deep hover:shadow-md"
      >
        <span>☕</span>
        <span>+ Add Review</span>
      </a>
      <ActionButton
        onClick={() => setSaved((v) => !v)}
        active={saved}
        label="Save"
        activeLabel="Saved"
        icon={
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <path d="M12 21 5 6h14Z" />
          </svg>
        }
      />
      <ActionButton
        onClick={() => setFollowing((v) => !v)}
        active={following}
        activeTone="good"
        label="Follow"
        activeLabel="Following"
        icon={
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M4 12h16M12 4v16" />
          </svg>
        }
      />
      <ActionButton
        onClick={share}
        active={copied}
        label="Share"
        activeLabel="Copied!"
        icon={
          copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 4 4L19 6" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v13M7 8l5-5 5 5" />
              <path d="M4 13v7h16v-7" />
            </svg>
          )
        }
      />
      <a
        href={`/compare?colleges=${slug}`}
        className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-ink bg-ink px-3.5 text-sm font-medium text-paper transition-colors hover:bg-signal hover:border-signal dark:border-cream dark:bg-cream dark:text-night dark:hover:border-signal dark:hover:bg-signal dark:hover:text-paper"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M8 4v16M16 4v16M3 8h5M11 16h5M16 8h5" />
        </svg>
        Compare
      </a>
    </div>
  );
}