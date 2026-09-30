import type { Mood } from "@/lib/data/types";

// Authored line faces for the five moods. One grammar: 24px viewBox,
// 1.8px round-cap strokes, no fills — the stamp ink of the wall.

const BASE = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function MoodFace({ mood, className }: { mood: Mood; className?: string }) {
  switch (mood) {
    case "furious":
      return (
        <svg {...BASE} className={className} aria-hidden>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M6.2 8.6l4 1.4" />
          <path d="M17.8 8.6l-4 1.4" />
          <path d="M8 16.4c1.2-1.6 6.8-1.6 8 0" />
          <path d="M10 11.2l-.6 1.6" />
          <path d="M14 11.2l.6 1.6" />
        </svg>
      );
    case "spent":
      return (
        <svg {...BASE} className={className} aria-hidden>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M6.4 10.4c.9-.9 2.3-.9 3.2 0" />
          <path d="M14.4 10.4c.9-.9 2.3-.9 3.2 0" />
          <path d="M8.2 16.6c1.3-.9 2.4.6 3.8 0 1.4-.6 2.5.9 3.8 0" />
        </svg>
      );
    case "done":
      return (
        <svg {...BASE} className={className} aria-hidden>
          <path d="M12 2.8c5.1 0 9.2 3 9.2 8.4 0 6.4-4.1 10-9.2 10s-9.2-2.4-9.2-8.2c0-2.6 1.6-4 3.4-3.6 1.2.3 1.8 1.4 1.6 2.6-.2 1.1-1.2 1.8-2.2 1.6" />
          <path d="M8.6 9.2l1.8 1.8" />
          <path d="M10.4 9.2l-1.8 1.8" />
          <path d="M13.6 9.2l1.8 1.8" />
          <path d="M15.4 9.2l-1.8 1.8" />
          <path d="M9.4 15.6c1.7 1.2 3.5 1.2 5.2 0" />
        </svg>
      );
    case "numb":
      return (
        <svg {...BASE} className={className} aria-hidden>
          <circle cx="12" cy="12" r="9.2" />
          <circle cx="8.8" cy="10.4" r="0.4" fill="currentColor" />
          <circle cx="15.2" cy="10.4" r="0.4" fill="currentColor" />
          <path d="M8.4 15.6h7.2" />
        </svg>
      );
    case "fine":
      return (
        <svg {...BASE} className={className} aria-hidden>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M7.2 10.2c.7-.8 1.9-.8 2.6 0" />
          <path d="M14.2 10.2c.7-.8 1.9-.8 2.6 0" />
          <path d="M8.6 14.6c2 1.8 4.8 1.8 6.8 0" />
        </svg>
      );
  }
}

export const MOOD_LABEL: Record<Mood, string> = {
  furious: "furious",
  spent: "spent",
  done: "done",
  numb: "numb",
  fine: "fine",
};
