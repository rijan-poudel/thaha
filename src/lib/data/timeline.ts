import type { TimelineEvent } from "./types";

// DEMO DATA — plausible editorial timeline for fictional colleges.

export const TIMELINE: TimelineEvent[] = [
  // aarambh
  { id: "aar-t1", collegeId: "aarambh", date: "2026-09-08", kind: "community", title: "Wi-Fi satisfaction up 18%", detail: "More verified students rate the campus internet positively after the new access-point rollout.", delta: 18, source: "aggregated reviews, last 28 days" },
  { id: "aar-t2", collegeId: "aarambh", date: "2026-08-14", kind: "fee", title: "Fee notice posted for 2083 intake", detail: "BSc CSIT listed at Rs 160,000/yr for new admissions.", source: "Notice board, Aarambh" },
  { id: "aar-t3", collegeId: "aarambh", date: "2026-07-30", kind: "announcement", title: "New computer lab opened — block B", detail: "60-seat lab with current-generation machines for shared CSIT/BCA use.", source: "Aarambh announcement" },
  { id: "aar-t4", collegeId: "aarambh", date: "2026-06-12", kind: "metric", title: "Result-delay complaints eased", detail: "Last semester results published within the promised window for the first time in three cycles.", delta: 12, source: "aggregated reviews" },
  { id: "aar-t5", collegeId: "aarambh", date: "2026-04-02", kind: "metric", title: "Placement mentions trending up", detail: "More graduating students describing third-party placements and referral hires in final-year channels.", delta: 9, source: "discussion mentions" },

  // chautari
  { id: "cha-t1", collegeId: "chautari", date: "2026-09-01", kind: "fee", title: "BBA fee raised to Rs 340,000/yr", detail: "~9.7% increase over last intake; third consecutive annual rise.", source: "Admission circular" },
  { id: "cha-t2", collegeId: "chautari", date: "2026-08-10", kind: "community", title: "Cancelled-class mentions increasing", detail: "28-day signal shows a rise in students reporting rescheduled classes.", delta: 11, source: "review & discussion tagging" },
  { id: "cha-t3", collegeId: "chautari", date: "2026-07-15", kind: "announcement", title: "New incubation wing for final-year startups", detail: "6-desk co-working space for BBA/MBA teams with external mentor visits.", source: "Chautari announcement" },
  { id: "cha-t4", collegeId: "chautari", date: "2026-05-22", kind: "metric", title: "Internship satisfaction improved", detail: "Spring placements ended with higher satisfaction than any prior cohort.", delta: 8, source: "verified alumni survey" },

  // siddhartha
  { id: "sid-t1", collegeId: "siddhartha", date: "2026-08-20", kind: "announcement", title: "Networking lab upgraded", detail: "New server rack and switching equipment installed for BE Computer practicals.", source: "Siddhartha announcement" },
  { id: "sid-t2", collegeId: "siddhartha", date: "2026-07-22", kind: "fee", title: "Fee notice for new intake", detail: "BE Computer at Rs 150,000/yr, BCA at Rs 118,000/yr.", source: "Notice, Siddhartha" },
  { id: "sid-t3", collegeId: "siddhartha", date: "2026-05-02", kind: "community", title: "Backup-power complaints steady", detail: "Mentions hold at a low-but-consistent level — students note afternoon load-shedding gaps.", delta: 0, source: "review tagging" },

  // suryadarshan
  { id: "sur-t1", collegeId: "suryadarshan", date: "2026-08-28", kind: "metric", title: "Internship placement rate up", detail: "Hotel-internship partners confirmed more summer seats; satisfaction rose on the 28-day signal.", delta: 14, source: "program records + reviews" },
  { id: "sur-t2", collegeId: "suryadarshan", date: "2026-07-01", kind: "fee", title: "Semester fee schedule announced late", detail: "Students flagged late publication of the autumn fee calendar.", source: "community reports" },
  { id: "sur-t3", collegeId: "suryadarshan", date: "2026-04-18", kind: "announcement", title: "New kitchen equipment for BHM lab", detail: "Replacement ovens and mixers round out the practical kitchen.", source: "Suryadarshan announcement" },

  // pashupati
  { id: "pas-t1", collegeId: "pashupati", date: "2026-09-05", kind: "community", title: "Washroom complaints trending down", detail: "Block C renovations appear to be lifting the low-water mark; mentions eased in the last month.", delta: -6, source: "review tagging" },
  { id: "pas-t2", collegeId: "pashupati", date: "2026-07-28", kind: "metric", title: "Result-delay complaints up", detail: "Mid-semester results ran late for year-2 engineering, driving the negative signal.", delta: 7, source: "discussion mentions" },
  { id: "pas-t3", collegeId: "pashupati", date: "2026-05-18", kind: "fee", title: "Fee notice for 2083 intake", detail: "BE Computer listed at Rs 185,000/yr.", source: "Notice, PCE" },
  { id: "pas-t4", collegeId: "pashupati", date: "2026-03-10", kind: "announcement", title: "Accreditation information updated", detail: "Engineering programs refreshed their TU annual affiliation documentation.", source: "TU records" },

  // makalu
  { id: "mak-t1", collegeId: "makalu", date: "2026-08-30", kind: "community", title: "Ward-placement questions rising", detail: "New first-years asking how much hands-on time clinical rotations actually give.", delta: 6, source: "discussions" },
  { id: "mak-t2", collegeId: "makalu", date: "2026-08-02", kind: "fee", title: "Fee notice for new intake", detail: "BSc Nursing at Rs 210,000/yr, BPH at Rs 175,000/yr.", source: "Admission circular" },
  { id: "mak-t3", collegeId: "makalu", date: "2026-06-09", kind: "metric", title: "Teaching satisfaction steady", detail: "Nursing faculty consistently rated among the stronger teaching teams in networks data.", delta: 4, source: "review aggregation" },

  // triveni
  { id: "tri-t1", collegeId: "triveni", date: "2026-08-12", kind: "announcement", title: "Lab seating replaced", detail: "New chairs and three monitors added to the main computer lab.", source: "Triveni notice" },
  { id: "tri-t2", collegeId: "triveni", date: "2026-04-10", kind: "fee", title: "Fee held for 2083 intake", detail: "BIT stays at Rs 95,000/yr; BBM at Rs 88,000/yr — unchanged.", source: "Notice, Triveni" },

  // kandara
  { id: "kan-t1", collegeId: "kandara", date: "2026-08-01", kind: "announcement", title: "Scholarship distribution made public", detail: "Campus published the full merit-aid list for the first time.", source: "Campus notice, Kandara" },
  { id: "kan-t2", collegeId: "kandara", date: "2026-06-20", kind: "metric", title: "Wi-Fi complaints flat", detail: "The start-and-stop campus internet continues to draw the same quiet complaints.", delta: 0, source: "review tagging" },
  { id: "kan-t3", collegeId: "kandara", date: "2026-03-15", kind: "fee", title: "Fees unchanged again", detail: "BBS at Rs 18,500/yr for the third consecutive year.", source: "Campus notice, Kandara" },
];

export const timelineFor = (collegeId: string) =>
  TIMELINE.filter((t) => t.collegeId === collegeId).sort((a, b) =>
    b.date.localeCompare(a.date),
  );

// demo sources used to ground AI summaries
import type { SourceRef } from "./types";

export const SOURCES: SourceRef[] = [
  { id: "src-aar-fee", collegeId: "aarambh", kind: "official", title: "Fee notice — 2083 intake", url: "https://aarambh.edu.np/fee", published: "2026-08-14", retrieved: "2026-08-15", snippet: "BSc CSIT: Rs 160,000 per year for new admissions.", note: "College notice board scan" },
  { id: "src-aar-lab", collegeId: "aarambh", kind: "announcement", title: "New block-B computer lab", url: "https://aarambh.edu.np/lab", published: "2026-07-30", retrieved: "2026-07-31", snippet: "60-seat lab opened with current-generation machines.", note: "College announcement" },
  { id: "src-cha-fee", collegeId: "chautari", kind: "official", title: "Admission circular — BBA 2083", url: "https://chautari.edu.np/admissions", published: "2026-09-01", retrieved: "2026-09-02", snippet: "BBA annual fee raised to Rs 340,000.", note: "Circular PDF, page 4" },
  { id: "src-cha-inc", collegeId: "chautari", kind: "announcement", title: "Incubation wing for final-year startups", published: "2026-07-15", retrieved: "2026-07-16", snippet: "Six-desk co-working space with external mentors.", note: "College announcement" },
  { id: "src-pas-fee", collegeId: "pashupati", kind: "official", title: "Fee notice — engineering intake", published: "2026-05-18", retrieved: "2026-05-19", snippet: "BE Computer: Rs 185,000 per year.", note: "Notice board scan, PCE" },
  { id: "src-sur-intern", collegeId: "suryadarshan", kind: "announcement", title: "Summer internship partner list", published: "2026-08-28", retrieved: "2026-08-29", snippet: "Confirmed partners for the autumn round included 4 Pokhara hotels.", note: "Program record, BHM" },
  { id: "src-mak-fee", collegeId: "makalu", kind: "official", title: "Admission circular — health programs", published: "2026-08-02", retrieved: "2026-08-03", snippet: "BSc Nursing Rs 210,000/yr; BPH Rs 175,000/yr.", note: "Circular PDF" },
  { id: "src-kan-scholar", collegeId: "kandara", kind: "announcement", title: "Public merit-aid list published", published: "2026-08-01", retrieved: "2026-08-01", snippet: "Full scholarship distribution made publicly available.", note: "Campus notice board" },

  // Siddhartha and Triveni both have timeline events that cite a notice in
  // prose ("Siddhartha announcement", "Notice, Triveni"). Without records here
  // their timeline pages rendered a Sources block with nothing in it, and the
  // cited notices were not resolvable — the exact gap the trust model claims
  // this project closes. Same shape as the records above: fee notices carry a
  // public URL, announcements don't.
  { id: "src-sid-lab", collegeId: "siddhartha", kind: "announcement", title: "Networking lab upgrade", published: "2026-08-20", retrieved: "2026-08-21", snippet: "New server rack and switching equipment installed for BE Computer practicals.", note: "College announcement" },
  { id: "src-sid-fee", collegeId: "siddhartha", kind: "official", title: "Fee notice — 2083 intake", url: "https://siddhartha.edu.np/fee", published: "2026-07-22", retrieved: "2026-07-23", snippet: "BE Computer: Rs 150,000 per year. BCA: Rs 118,000 per year.", note: "Notice board scan" },
  { id: "src-tri-lab", collegeId: "triveni", kind: "announcement", title: "Computer lab seating replaced", published: "2026-08-12", retrieved: "2026-08-13", snippet: "New chairs and three monitors added to the main computer lab.", note: "Triveni notice" },
  { id: "src-tri-fee", collegeId: "triveni", kind: "official", title: "Fee notice — fees held for 2083", url: "https://triveni.edu.np/fee", published: "2026-04-10", retrieved: "2026-04-11", snippet: "BIT unchanged at Rs 95,000/yr; BBM unchanged at Rs 88,000/yr.", note: "Notice board scan" },
];

export const sourcesFor = (collegeId: string) =>
  SOURCES.filter((s) => s.collegeId === collegeId);