import type {
  College,
  CollegeProgram,
  EvidenceSummary,
  Program,
  University,
  WishQuote,
} from "./types";
import { UNIVERSITIES } from "./universities";
import { COLLEGES, COLLEGE_PROGRAMS } from "./colleges";
import { PROGRAMS } from "./programs";
import { METRICS, metricsFor } from "./metrics";
import { REVIEWS, reviewsFor } from "./reviews";
import { TAGS } from "./tags";
import { CLAIMS } from "./claims";
import { TIMELINE, SOURCES, sourcesFor } from "./timeline";
import { THREADS, threadsFor } from "./threads";
import { DIMENSIONS } from "./dimensions";
import type { Dimension } from "./types";

// ------------------ core getters ------------------

export function getUniversityBySlug(slug: string): University | undefined {
  return UNIVERSITIES.find((u) => u.slug === slug);
}
export function getUniversity(id: string): University | undefined {
  return UNIVERSITIES.find((u) => u.id === id);
}
export function getCollegeBySlug(slug: string): College | undefined {
  return COLLEGES.find((c) => c.slug === slug);
}
export function getCollege(id: string): College | undefined {
  return COLLEGES.find((c) => c.id === id);
}
export function getProgramBySlug(slug: string): Program | undefined {
  return PROGRAMS.find((p) => p.slug === slug);
}
export function getProgram(id: string): Program | undefined {
  return PROGRAMS.find((p) => p.id === id);
}
export function collegePrograms(collegeId: string): CollegeProgram[] {
  return COLLEGE_PROGRAMS.filter((cp) => cp.collegeId === collegeId);
}
export function collegesOfUniversity(universityId: string): College[] {
  return COLLEGES.filter((c) => c.universityId === universityId);
}
export function collegesOfProgram(programId: string) {
  return COLLEGE_PROGRAMS.filter((cp) => cp.programId === programId)
    .map((cp) => getCollege(cp.collegeId))
    .filter((c): c is College => Boolean(c));
}

export function programCoverage(programId: string) {
  const cps = COLLEGE_PROGRAMS.filter((cp) => cp.programId === programId);
  let min = Infinity;
  let max = 0;
  let count = 0;
  for (const cp of cps) {
    if (cp.fee.range) {
      min = Math.min(min, cp.fee.range[0]);
      max = Math.max(max, cp.fee.range[1]);
      count++;
    }
  }
  return {
    colleges: cps.length,
    withFees: count,
    feeRange: count ? [min, max] : null,
  };
}

// ------------------ metrics + pulse ------------------

export { metricsFor };

export const allMetrics = () => METRICS;

export function dimensionOf(id: string): Dimension | undefined {
  return DIMENSIONS.find((d) => d.id === id);
}

const PULSE_SETS: Record<string, string[]> = {
  teaching: ["teacherAttendance", "teacherClarity", "teacherApproach", "assignmentFrequency", "assignmentFeedback", "practicalLearning"],
  labs: ["labs", "practicalLearning"],
  internet: ["wifi", "electricity", "backupPower"],
  admin: ["adminResponsiveness", "timetable", "examCommunication", "resultDelays", "feeTransparency", "complaintHandling"],
  facilities: ["classrooms", "library", "washrooms", "drinkingWater", "cafeteria", "sports", "parking", "acHeating"],
  career: ["internships", "careerCounseling", "industryExposure", "placementAssistance", "networking", "alumniSupport"],
  campusLife: ["clubs", "events", "socialEnvironment", "safety", "studentPolitics", "inclusivity", "peerCompetition"],
  value: ["feeTransparency", "placementAssistance", "internships", "careerCounseling", "academicPressure"],
};

export interface PulseEntry {
  id: string;
  label: string;
  score: number;
  count: number;
  trend: number;
}

export function collegePulse(collegeId: string): PulseEntry[] {
  const m = metricsFor(collegeId);
  const out: PulseEntry[] = [];
  for (const [key, ids] of Object.entries(PULSE_SETS)) {
    const dims = ids
      .map((id) => m.scores.find((s) => s.dimensionId === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    if (!dims.length) continue;
    const avg = Math.round(dims.reduce((a, s) => a + s.score, 0) / dims.length);
    const count = dims.reduce((a, s) => a + s.count, 0);
    const trend = Math.round(dims.reduce((a, s) => a + s.trend, 0) / dims.length);
    out.push({ id: key, label: labelFor(key), score: avg, count, trend });
  }
  return out;
}

function labelFor(key: string) {
  const map: Record<string, string> = {
    teaching: "Teaching",
    labs: "Labs & equipment",
    internet: "Internet & power",
    admin: "Administration",
    facilities: "Facilities",
    career: "Career support",
    campusLife: "Student life",
    value: "Value",
  };
  return map[key] ?? key;
}

// ------------------ quotes + reviews ------------------

export function wishQuotes(collegeId: string): WishQuote[] {
  return reviewsFor(collegeId)
    .map((r) => ({
      id: r.id,
      collegeId,
      reviewer: r.reviewer,
      tier: r.reviewerTier,
      program: getProgram(r.programId)?.name ?? r.programId,
      year: r.batch,
      quote: r.wishIKnew,
      emotion: classifyEmotion(r.wishIKnew),
    }))
    .filter((q) => q.quote && q.quote !== "—");
}

function classifyEmotion(text: string): WishQuote["emotion"] {
  const warn = /regret|worse|disaster|over-promis|hard|struggle|deal-breaker|complain|delay|catch|cold|late|bait/i;
  const glow = /recommend|genuinely|love|worth|serious|best|strong|culture does the teaching|real/i;
  if (warn.test(text)) return "warn";
  if (glow.test(text)) return "glow";
  return "neutral";
}

export function reviewStats(collegeId: string) {
  const rs = reviewsFor(collegeId);
  const verified = rs.filter((r) => r.reviewerTier !== "community").length;
  const avgValue = rs.length
    ? Math.round(rs.reduce((a, r) => a + r.overallValue, 0) / rs.length)
    : 0;
  return {
    total: rs.length,
    verified,
    community: rs.length - verified,
    avgValue,
  };
}

// ------------------ evidence summary ------------------

// Grounded summaries are hand-authored per college in demo; each
// claim carries refs to real SourceRef ids and sentiment tags.
export function evidenceSummary(collegeId: string): EvidenceSummary {
  const base = summaries[collegeId];
  const reviews = reviewsFor(collegeId);
  const sources = sourcesFor(collegeId);
  const discussions = threadsFor(collegeId);
  if (base) {
    return {
      headline: base.headline ?? "Not enough evidence yet.",
      claims: base.claims ?? [],
      basedOn: {
        reviews: reviews.length + (base.sampleBoost ?? 0),
        discussions: discussions.length + (base.discussionBoost ?? 0),
        sources: sources.length,
      },
      generated: "2026-09-14",
    };
  }
  return {
    headline:
      "Not enough evidence yet. Students are the dataset — a few more reviews will unlock a grounded summary.",
    claims: [],
    basedOn: { reviews: reviews.length, discussions: discussions.length, sources: sources.length },
    generated: "2026-09-14",
  };
}

const summaries: Record<string, Partial<EvidenceSummary> & { sampleBoost?: number; discussionBoost?: number }> = {
  aarambh: {
    headline:
      "Students consistently praise the labs and computing culture; administration and parking draw the recurring complaints.",
    claims: [
      {
        text: "Lab quality and hands-on learning are the strongest recurring theme — most responses describe working equipment and a real coding culture.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#goodlabs", "#coderculture"],
        refIds: ["aarambh-r1", "aarambh-r2", "aarambh-r4"],
        sample: 48,
      },
      {
        text: "Wi-Fi satisfaction improved materially after the 2026 access-point rollout.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#wifiworks"],
        refIds: ["aarambh-r1", "src-aar-lab"],
        sample: 31,
      },
      {
        text: "Administration responsiveness is the most consistent criticism — slow, but described as 'not hostile'.",
        source: "reviews",
        category: "Administration",
        tags: ["#adminissues"],
        refIds: ["aarambh-r1", "aarambh-r3"],
        sample: 22,
      },
      {
        text: "Tuition for new admissions: Rs 160,000/yr for BSc CSIT, up 6.7% from the previous intake.",
        source: "official",
        category: "Fees",
        tags: [],
        refIds: ["src-aar-fee"],
      },
    ],
    sampleBoost: 210,
    discussionBoost: 6,
  },
  chautari: {
    headline:
      "The BBA's network and events culture earn consistent praise, while year-on-year fee rises and cancelled-class reports are the recurring complaints.",
    claims: [
      {
        text: "Networking, event culture, and internship leads are the most cited strengths — described as 'the product'.",
        source: "reviews",
        category: "Career",
        tags: ["#goodnetwork", "#eventculture", "#internships"],
        refIds: ["chautari-r1", "chautari-r4"],
        sample: 39,
      },
      {
        text: "Fees rose to Rs 340,000/yr (BBA) — the third consecutive annual increase, with transparency complaints concentrated around it.",
        source: "official",
        category: "Fees",
        tags: ["#expensive", "#feequestionable"],
        refIds: ["src-cha-fee"],
      },
      {
        text: "Cancelled-class mentions increased over the last 28 days, with a pattern of weekday cancellations rescheduled to Saturdays.",
        source: "discussions",
        category: "Teaching",
        tags: ["#classcancellations"],
        refIds: ["t-ch-2", "chautari-r2"],
        sample: 26,
      },
    ],
    sampleBoost: 280,
    discussionBoost: 14,
  },
  siddhartha: {
    headline:
      "Teaching and lab quality score well for the fee; backup-power coverage during load-shedding is the persistent weak spot.",
    claims: [
      {
        text: "Lab equipment is rated the best in the region among demo responses; teaching is described as above average for the fee.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#goodlabs", "#goodteaching"],
        refIds: ["sid-r1", "sid-r3"],
        sample: 19,
      },
      {
        text: "Backup power covers 'most' outages but not all — afternoon load-shedding gaps are cited without a recent improvement.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#powerissues"],
        refIds: ["sid-r1", "sid-t3"],
        sample: 15,
      },
    ],
    sampleBoost: 90,
    discussionBoost: 3,
  },
  suryadarshan: {
    headline:
      "Internships and a warm campus environment lead the positives; Wi-Fi reliability and late fee announcements are the standard gripes.",
    claims: [
      {
        text: "The hotel-internship pipeline for BHM is the strongest claim students corroborate — partner seats expanded again this cycle.",
        source: "reviews",
        category: "Career",
        tags: ["#internships", "#kitchenlab"],
        refIds: ["sury-r2", "src-sur-intern"],
        sample: 30,
      },
      {
        text: "Social environment and safety receive near-unanimous good marks.",
        source: "reviews",
        category: "Campus",
        tags: ["#goodvibes"],
        refIds: ["sury-r1", "sury-r2"],
        sample: 25,
      },
      {
        text: "Wi-Fi reliability is the most repeated complaint — 'the Wi-Fi lies about itself on a weekly basis'.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#wifinope"],
        refIds: ["sury-r1"],
        sample: 19,
      },
    ],
    sampleBoost: 150,
    discussionBoost: 5,
  },
  pashupati: {
    headline:
      "Engineering teaching maintains a strong reputation; repetitive result delays and washroom conditions are the dominant complaints.",
    claims: [
      {
        text: "Core teaching — attendance, clarity, practical rigour — is the most consistently praised dimension.",
        source: "reviews",
        category: "Teaching",
        tags: ["#goodteaching", "#harddegree"],
        refIds: ["pash-r1", "pash-r3"],
        sample: 36,
      },
      {
        text: "Result delays are the top negative signal; the pattern persists across cycles and forces students to plan forms backwards.",
        source: "discussions",
        category: "Administration",
        tags: ["#resultdelays"],
        refIds: ["t-pash-1", "pas-t2"],
        sample: 29,
      },
      {
        text: "Washroom complaints trended down after block-C renovation work, off a historically low base.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#washroomproblems"],
        refIds: ["pas-t1", "pash-r1"],
        sample: 26,
      },
    ],
    sampleBoost: 220,
    discussionBoost: 8,
  },
  makalu: {
    headline:
      "Teaching rigor and faculty respect lead the positives; the gap between advertised and actual ward exposure is the live question.",
    claims: [
      {
        text: "Nursing faculty rigidity and respect for students are consistently praised — 'my first ward felt familiar'.",
        source: "reviews",
        category: "Teaching",
        tags: ["#rigorous", "#kindstaff"],
        refIds: ["mak-r1", "mak-r3"],
        sample: 23,
      },
      {
        text: "Clinical placement is real but attendance-differentiated; recruitment wording over-promises hands-on ward time.",
        source: "discussions",
        category: "Career",
        tags: ["#clinicalpledges"],
        refIds: ["t-mak-1", "mak-r1"],
        sample: 17,
      },
    ],
    sampleBoost: 80,
    discussionBoost: 4,
  },
  triveni: {
    headline:
      "Honest pricing and responsive admin are the draws; labs and placement support trail two steps behind the brochure.",
    claims: [
      {
        text: "Fee transparency and value-for-money top the positives — the fee was held flat for the 2083 intake.",
        source: "reviews",
        category: "Fees",
        tags: ["#cheapauth"],
        refIds: ["triv-r1"],
        sample: 14,
      },
      {
        text: "Placement support is effectively self-service; facilities are described as 'almost there'.",
        source: "discussions",
        category: "Career",
        tags: ["#almostthere"],
        refIds: ["triv-r2"],
        sample: 13,
      },
    ],
    sampleBoost: 60,
    discussionBoost: 2,
  },
  kandara: {
    headline:
      "Unmatched value and committed teachers anchor the experience; minimal Wi-Fi and occasional politics are the accepted trade-offs.",
    claims: [
      {
        text: "Public affordability is the defining positive — fees unchanged for a third year, with transparent scholarship distribution.",
        source: "official",
        category: "Fees",
        tags: ["#bestvalue"],
        refIds: ["kan-t1", "kan-t3"],
      },
      {
        text: "Teaching commitment is rated well above expectations for the price point.",
        source: "reviews",
        category: "Teaching",
        tags: ["#goodteaching"],
        refIds: ["kan-r1", "kan-r2"],
        sample: 18,
      },
      {
        text: "Wi-Fi is 'pretend' and campus politics warrant avoidance — both flagged consistently, neither improving.",
        source: "reviews",
        category: "Infrastructure",
        tags: ["#wifinope", "#politics"],
        refIds: ["kan-r1"],
        sample: 19,
      },
    ],
    sampleBoost: 130,
    discussionBoost: 5,
  },
};

// ------------------ search index ------------------
// Search lives in ./search so client components can import it without pulling
// the whole seed datastore into the browser bundle. Re-exported here for
// server-side callers that already have db.ts in scope.
export { SEARCH_INDEX, searchEntities, searchIndex, type SearchItem } from "./search";

// ------------------ evidence refs ------------------
// A claim's `refIds` are opaque record ids. The evidence panel used to render
// only "n evidence links" and tell the reader to go ask a chatbot — which is
// the opposite of the product's promise. Resolve them server-side into real
// destinations; the client component receives plain {href,label} pairs so it
// still never imports the datastore.

export interface EvidenceRefLink {
  href: string;
  label: string;
  external: boolean;
}

export function resolveEvidenceRef(refId: string): EvidenceRefLink | null {
  const review = REVIEWS.find((r) => r.id === refId);
  if (review) {
    const college = COLLEGES.find((c) => c.id === review.collegeId);
    if (college) {
      return {
        href: `/college/${college.slug}/reviews#${refId}`,
        label: `review · ${review.reviewer}`,
        external: false,
      };
    }
  }

  const thread = THREADS.find((t) => t.id === refId);
  if (thread) {
    return { href: `/discussions/${thread.id}`, label: `thread · ${thread.title}`, external: false };
  }

  const source = SOURCES.find((s) => s.id === refId);
  if (source) {
    if (source.url) {
      return { href: source.url, label: `source · ${source.title}`, external: true };
    }
    const college = COLLEGES.find((c) => c.id === source.collegeId);
    if (college) {
      return {
        href: `/college/${college.slug}/timeline#${source.id}`,
        label: `source · ${source.title}`,
        external: false,
      };
    }
  }

  return null;
}

/** Resolve every ref in an evidence summary, keyed by ref id. */
export function evidenceRefMap(summary: EvidenceSummary): Record<string, EvidenceRefLink> {
  const map: Record<string, EvidenceRefLink> = {};
  for (const claim of summary.claims) {
    for (const id of claim.refIds) {
      if (map[id]) continue;
      const link = resolveEvidenceRef(id);
      if (link) map[id] = link;
    }
  }
  return map;
}

// convenience: data exports for callers
export { REVIEWS, TAGS, CLAIMS, TIMELINE, SOURCES, THREADS, reviewsFor };

export { tagsFor } from "./tags";