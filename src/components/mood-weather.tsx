import { MoodFace } from "./mood-face";
import { MOODS, type CollegeStats, type Mood } from "@/lib/data/types";

const WEATHER: Record<Mood, string> = {
  furious: "bring receipts",
  spent: "coffee sales up 400%",
  done: "handle with care",
  numb: "quietly seething",
  fine: "suspiciously okay",
};

/**
 * Emotional weather — the mood distribution of a wall as one rounded
 * strip. The dominant mood gets the tangerine; everything else stays calm.
 */
export function MoodWeather({ stats }: { stats: CollegeStats | undefined }) {
  if (!stats || stats.count === 0) {
    return <p className="meta">Emotional weather: unknown — no posts on this wall yet.</p>;
  }

  const dominant = MOODS.reduce((a, b) => (stats.moods[a] >= stats.moods[b] ? a : b));
  const total = stats.count;

  return (
    <div>
      <div
        className="flex h-10 w-full overflow-hidden rounded-full border border-hairline bg-raise"
        role="img"
        aria-label={`mood distribution across ${total} posts`}
      >
        {MOODS.map((m) => {
          const count = stats.moods[m];
          if (count === 0) return null;
          const pct = Math.max(7, Math.round((count / total) * 100));
          return (
            <div
              key={m}
              className={`grid place-items-center border-r border-hairline last:border-r-0 ${
                m === dominant ? "bg-accent" : ""
              }`}
              style={{ width: `${pct}%` }}
              title={`${m}: ${count}`}
            >
              <MoodFace mood={m} className={`h-4.5 w-4.5 ${m === dominant ? "text-[#1c1916]" : "text-soft"}`} />
            </div>
          );
        })}
      </div>
      <p className="meta mt-2">
        Emotional weather: mostly <span className="font-bold text-fg">{dominant}</span> — {WEATHER[dominant]}.
      </p>
    </div>
  );
}
