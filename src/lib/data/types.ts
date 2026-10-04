// ============================================================
// thaha — core domain types
// Mirrors the production PostgreSQL schema (see supabase/migrations).
// The local read layer is JSON-backed for zero-config dev;
// swap repositories for Supabase queries in production.
// ============================================================

export type Integrity = "official" | "verified" | "community" | "ai-summary" | "public-source" | "college";

export interface TrustBadge {
  kind: Integrity;
  label: string;
  detail?: string;
}

// ------------- universities -------------

export interface University {
  id: string;
  slug: string;
  name: string;
  shortName: string; // "TU"
  type: "public" | "deemed";
  established: number;
  city: string;
  website?: string;
  description: string;
  programCount: number;
  campusCount: number;
  totalStudents: string;
}

// ------------- colleges / campuses -------------

export interface Campus {
  id: string;
  slug: string;
  name: string;
  shortName?: string;
  universityId: string;
  city: string;
  area?: string;
  established: number;
  // evidence fields
  infoSource: string;
  infoVerified: string; // ISO date
  feeNotice?: string;
}

export interface College {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  universityId: string;
  campusId?: string;
  city: string;
  area: string;
  established: number;
  type: "constituent" | "affiliated";
  kind: string[]; // "computing" | "management" | "engineering" | ...
  ownership: "private" | "public";
  aliases: string[];
  blurb: string;
  admissions: { intake: string; seats: number; cutoffs?: string };
  contact?: { address?: string; phone?: string; website?: string };
  // evidence
  dataNote: string;
  claim: string;
  infoSource: string;
  infoVerified: string;
}

// ------------- programs -------------

export interface Program {
  id: string;
  slug: string;
  name: string; // "BSc CSIT"
  longName: string;
  level: "bachelor" | "master" | "diploma";
  stream: string; // "computing" | "management" | "engineering" | "health" | "humanities"
  years: number;
  description: string;
}

/** Fee block referenced by range + history + source */
export interface FeeEntry {
  perYear: string; // formatted "Rs 245,000"
  range?: [number, number];
  history: { year: string; value: string; change?: string }[];
  covers: string[];
  source: string;
  verified: string;
}

export interface CollegeProgram {
  collegeId: string;
  programId: string;
  seats: number;
  fee: FeeEntry;
  intakes: string[];
  semesterSystem: boolean;
  internshipCount: string; // "Required, final year"
  schedule: string; // "Weekday · 7:00–13:30"
  notes: string;
}

// ------------- metrics -------------

export interface Dimension {
  id: string;
  label: string;
  short: string;
  group: MetricGroup;
  phrasing: string; // statement form e.g. "Teachers attend class consistently"
}

export type MetricGroup =
  | "teaching"
  | "infrastructure"
  | "administration"
  | "career"
  | "campus";

export interface MetricGroupMeta {
  id: MetricGroup;
  label: string;
  blurb: string;
  order: number;
}

/** one scored dimension for one college */
export interface MetricScore {
  dimensionId: string;
  score: number; // 0-100
  count: number;
  trend: number; // delta vs previous period
}

export interface CollegeMetrics {
  collegeId: string;
  scores: MetricScore[];
  responseBase: number; // "based on N responses"
  updated: string; // ISO
}

// ------------- sentiment tags (what students keep saying) -------------

export interface SentimentSplit {
  good: number;
  mixed: number;
  bad: number;
}

export interface SentimentTag {
  id: string; // slug like "goodlabs"
  label: string; // "#goodlabs"
  collegeId: string;
  count: number;
  split: SentimentSplit;
  trend: number;
  quote: string; // a representative snippet
  quoteAttribution: string;
}

// ------------- reviews -------------

export type ReviewerTier = "verified-current" | "verified-alumni" | "community";

export interface Review {
  id: string;
  collegeId: string;
  programId: string;
  reviewerTier: ReviewerTier;
  reviewer: string; // pseudonym
  batch: string; // "Batch 2078 · Year 3"
  dimensions: Record<string, number>; // dimensionId -> 0-100
  overallValue: number;
  paidFees: string;
  wishIKnew: string;
  improved?: string;
  worse?: string;
  text?: string;
  date: string;
  helpful: number;
  verifiedNote?: string;
}

// ------------- alumni / outcomes -------------

export interface AlumniEntry {
  id: string;
  collegeId: string;
  programName: string;
  gradYear: string;
  workedInField: boolean;
  degreeUseful: number; // 0-100
  collegeHelpedInternship: boolean;
  collegeHelpedNetworking: boolean;
  curriculumValuable: number;
  wouldRepeat: boolean;
  reflection: string;
}

// ------------- claims (marketing vs reality) -------------

export type AgreeBucket = "agree" | "mostly" | "mixed" | "disagree";

export interface Claim {
  id: string;
  collegeId: string;
  claim: string; // what the brochure says
  source: string;
  sourceDate: string;
  distribution: Record<AgreeBucket, number>;
  count: number;
  link?: string;
}

// ------------- timeline editorial events -------------

export type TimelineKind =
  | "metric"
  | "fee"
  | "source"
  | "announcement"
  | "community";

export interface TimelineEvent {
  id: string;
  collegeId: string;
  date: string; // ISO
  kind: TimelineKind;
  title: string;
  detail: string;
  delta?: number;
  link?: string;
  source?: string;
}

// ------------- wish-I-knew quotes -------------

export interface WishQuote {
  id: string;
  collegeId: string;
  reviewer: string;
  tier: ReviewerTier;
  program: string;
  year: string;
  quote: string;
  emotion: "warn" | "glow" | "neutral";
}

// ------------- discussions -------------

export interface Reply {
  id: string;
  author: string;
  tier: ReviewerTier;
  time: string;
  body: string;
  votes: number;
  verified?: boolean;
  /** Live replies land .pending. — true while only the author/moderators see it. */
  pending?: boolean;
}

export interface Thread {
  id: string;
  collegeId?: string; // global threads have no college
  slug: string;
  title: string;
  body: string;
  author: string;
  tier: ReviewerTier;
  time: string;
  votes: number;
  replyCount: number;
  tag: string;
  replies: Reply[];
}

// ------------- live activity -------------

export interface LiveSignal {
  id: string;
  kind: "review" | "mention" | "fee" | "alumni" | "thread" | "verify";
  text: string;
  timeLabel: string;
  collegeSlug?: string;
  collegeName?: string;
}

// ------------- trending -------------

export interface TrendingItem {
  id: string;
  title: string;
  replyCount: number;
  trending: number;
  timeLabel: string;
  link?: string;
  tag?: string;
}

/** One highlighted month-over-month change for a college. */
export interface CollegePulseItem {
  id: string;
  /** College **id** (not slug) — resolve with `getCollege`. */
  collegeId: string;
  title: string;
  detail: string;
  /** Signed percentage change; 0 means "changed, not a rise/fall". */
  delta: number;
  kind: "metric" | "fee" | "community";
  tag: string;
}

// ------------- sources / evidence -------------

export interface SourceRef {
  id: string;
  collegeId: string;
  kind: "official" | "reddit" | "press" | "video" | "announcement";
  title: string;
  url?: string;
  published: string;
  retrieved: string;
  snippet: string;
  note: string;
}

export interface SummaryClaim {
  text: string;
  source: "reviews" | "discussions" | "official" | "public-source";
  category: string;
  tags: string[];
  refIds: string[]; // source or review refs
  sample?: number;
}

export interface EvidenceSummary {
  headline: string;
  claims: SummaryClaim[];
  basedOn: { reviews: number; discussions: number; sources: number };
  generated: string;
}

// ------------- comparison -------------

export type CompareRow =
  | { kind: "metric"; label: string; values: number[]; group: MetricGroup }
  | {
      kind: "note";
      label: string;
      values: string[];
    }
  | { kind: "head"; label: string };

// ------------- onboarding -------------

export interface OnboardingPrefs {
  fields: { id: string; label: string; emoji?: string }[];
  budget: { id: string; label: string }[];
  cities: string[];
}