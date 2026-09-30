// ============================================================
// thaha — core domain types (the wall)
// ============================================================

/** How the rant was slammed down. Drives the mood stamp + weather strip. */
export const MOODS = ["furious", "spent", "done", "numb", "fine"] as const;
export type Mood = (typeof MOODS)[number];

export interface College {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  /** University short label, e.g. "TU", "PU", "PU (Purbanchal)", "MWU" */
  university: string;
  city: string;
  area: string;
  established: number;
  kind: string[];
  blurb: string;
  note: string; // demo disclaimer, shown on the wall page
}

export interface Rant {
  id: string;
  college: string; // college slug
  body: string;
  mood: Mood;
  felt: number;
  /** line index (sentence) -> felt count; drives the pre-swiped highlighter lines */
  hot: Record<string, number>;
  flags: number;
  hidden: boolean;
  createdAt: string; // ISO
}

export interface CollegeStats {
  college: string; // slug
  count: number;
  felt: number;
  moods: Record<Mood, number>;
}
