import { MoodFace } from "./mood-face";
import type { Mood } from "@/lib/data/types";

export interface CrawlItem {
  text: string;
  meta: string;
  mood: Mood;
}

/**
 * A quiet content ticker: real rant fragments in a warm rounded strip,
 * each stamped with its mood face in tangerine. Pauses on hover; stills
 * under prefers-reduced-motion.
 */
export function Crawl({ items }: { items: CrawlItem[] }) {
  if (items.length === 0) return null;
  const row = (ariaHidden: boolean) => (
    <div aria-hidden={ariaHidden} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center text-[0.875rem] font-medium">
          <MoodFace mood={item.mood} className="mx-3.5 h-4 w-4 shrink-0 text-accent-text" />
          <span className="px-1.5">&ldquo;{item.text}&rdquo;</span>
          <span className="px-1.5 text-soft">— {item.meta}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="group overflow-hidden border-y border-hairline bg-dim py-3"
      role="marquee"
      aria-label="screams from the wall, scrolling"
    >
      <div className="crawl-track group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export function crawlItemsFrom(
  rants: { id: string; body: string; mood: Mood; college: string }[],
  collegeNames: Map<string, string>,
): CrawlItem[] {
  return rants.slice(0, 12).map((r) => {
    const first = r.body.split(/(?<=[.!?])\s+/)[0] ?? r.body;
    const text = first.length > 96 ? `${first.slice(0, 93).trimEnd()}…` : first;
    return {
      text,
      meta: `${collegeNames.get(r.college) ?? r.college} · ${r.mood}`,
      mood: r.mood,
    };
  });
}
