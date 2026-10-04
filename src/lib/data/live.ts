import type { CollegePulseItem, LiveSignal, TrendingItem } from "./types";

// DEMO ACTIVITY — counts here are plausible demo values, never real-time.

export const TRENDING_QUESTIONS: TrendingItem[] = [
  { id: "tr1", title: "Is Aarambh worth the fee?", replyCount: 3, trending: 34, timeLabel: "2h", tag: "worth-the-fee", link: "/discussions/t-ar-1" },
  { id: "tr2", title: "Which CSIT college actually has usable labs?", replyCount: 2, trending: 51, timeLabel: "6h", tag: "labs", link: "/discussions/t-gl-2" },
  { id: "tr3", title: "KU vs TU for computer engineering?", replyCount: 3, trending: 67, timeLabel: "4h", tag: "computing", link: "/discussions/t-ku-1" },
  { id: "tr4", title: "Does attendance matter this much?", replyCount: 2, trending: 38, timeLabel: "1d", tag: "attendance", link: "/discussions/t-gl-3" },
  { id: "tr5", title: "Best BBA under 8 lakh?", replyCount: 1, trending: 44, timeLabel: "8h", tag: "worth-the-fee", link: "/discussions/t-gl-4" },
  { id: "tr6", title: "Why did Chautari raise fees again?", replyCount: 3, trending: 42, timeLabel: "5h", tag: "fees", link: "/discussions/t-ch-1" },
  { id: "tr7", title: "What do you actually get from a PU BBA?", replyCount: 9, trending: 22, timeLabel: "12h", tag: "programs" },
];

export const COLLEGE_PULSE_FEATURED: CollegePulseItem[] = [
  {
    id: "cp1",
    kind: "metric",
    collegeId: "aarambh",
    title: "Wi-Fi satisfaction ↑ 18%",
    detail: "Rollout of new access points is showing up in 28-day review signals.",
    delta: 18,
    tag: "#wifiworks",
  },
  {
    id: "cp2",
    kind: "fee",
    collegeId: "chautari",
    title: "Fees changed this semester",
    detail: "BBA moved to Rs 340,000/yr — third consecutive annual rise.",
    delta: 0,
    tag: "#expensive",
  },
  {
    id: "cp3",
    kind: "community",
    collegeId: "pashupati",
    title: "More students flag result delays",
    detail: "Year-2 engineering mid-sem results ran late again.",
    delta: 7,
    tag: "#resultdelays",
  },
  {
    id: "cp4",
    kind: "metric",
    collegeId: "suryadarshan",
    title: "Internship satisfaction improved",
    detail: "Hotel partners confirmed more autumn seats.",
    delta: 14,
    tag: "#internships",
  },
  {
    id: "cp5",
    kind: "community",
    collegeId: "makalu",
    title: "Students asking about ward time",
    detail: "Spike in clinical-placement questions from new first-years.",
    delta: 6,
    tag: "#clinicalpledges",
  },
  {
    id: "cp6",
    kind: "metric",
    collegeId: "kandara",
    title: "Merit-aid list made public",
    detail: "First fully transparent scholarship distribution in campus history.",
    delta: 0,
    tag: "#bestvalue",
  },
];

export const LIVE_SIGNALS: LiveSignal[] = [
  { id: "ls1", kind: "verify", text: "A verified CSIT student joined Aarambh's profile", timeLabel: "2m", collegeSlug: "aarambh-college-of-computing", collegeName: "Aarambh College of Computing" },
  { id: "ls2", kind: "mention", text: "12 students mentioned lab equipment at Siddhartha this week", timeLabel: "14m", collegeSlug: "siddhartha-institute-of-technology", collegeName: "Siddhartha Institute of Technology" },
  { id: "ls3", kind: "review", text: "New verified review on Suryadarshan · BHM · Year 2", timeLabel: "31m", collegeSlug: "suryadarshan-college-pokhara", collegeName: "Suryadarshan College" },
  { id: "ls4", kind: "fee", text: "Fee information updated for Chautari's 2083 intake", timeLabel: "1h", collegeSlug: "chautari-institute-of-management", collegeName: "Chautari Institute of Management" },
  { id: "ls5", kind: "alumni", text: "New alumni review from Kandara Campus · BBS '73", timeLabel: "2h", collegeSlug: "kandara-campus-surkhet", collegeName: "Kandara Campus" },
  { id: "ls6", kind: "thread", text: "Hot thread: 'Which CSIT college actually has usable labs?'", timeLabel: "2h", collegeName: "Community" },
  { id: "ls7", kind: "mention", text: "Washroom mentions eased at Pashupati after block-C work", timeLabel: "3h", collegeSlug: "pashupati-college-of-engineering", collegeName: "Pashupati College of Engineering" },
  { id: "ls8", kind: "review", text: "New community review on Triveni · BIT · Year 2", timeLabel: "4h", collegeSlug: "triveni-college-birgunj", collegeName: "Triveni College" },
  { id: "ls9", kind: "verify", text: "Alumni joined Makalu Health Sciences's profile · Nursing '76", timeLabel: "5h", collegeSlug: "makalu-institute-of-health-sciences", collegeName: "Makalu Institute of Health Sciences" },
  { id: "ls10", kind: "mention", text: "Discussion rising: 'Is Aarambh worth Rs 160k/yr?'", timeLabel: "6h", collegeName: "Community" },
];

// Kept distinct from the Pulse cards below the fold — the ticker is the
// headline reel, not a second copy of the same six facts.
export const TICKER_ITEMS = [
  "KU vs TU for computer engineering — 3 replies",
  "Siddhartha · new networking lab on file",
  "Islington vs Herald vs Chautari — comparison live",
  "Triveni · community review filed · BIT Year 2",
  "Makalu · alumni from Nursing '76 joined the record",
  "Kandara · BBS '73 alumni review on file",
  "Pashupati · washroom mentions easing after block-C work",
  "Aarambh · verified CSIT student joined the record",
];

export const EXPLORE_OPTIONS = {
  programs: [
    { label: "BSc CSIT", slug: "/program/bsc-csit" },
    { label: "BE Computer", slug: "/program/be-computer" },
    { label: "BBA", slug: "/program/bba" },
    { label: "BHM", slug: "/program/bhm" },
    { label: "BCA", slug: "/program/bca" },
    { label: "BSc Nursing", slug: "/program/bsc-nursing" },
  ],
  whatMatters: [
    { label: "Good labs", tag: "labs" },
    { label: "Lower fees", tag: "fees" },
    { label: "Relaxed attendance", tag: "attendance" },
    { label: "Strong internship support", tag: "internships" },
    { label: "Good campus life", tag: "campus" },
    { label: "Good administration", tag: "admin" },
    { label: "Strong teaching", tag: "teaching" },
    { label: "Low academic pressure", tag: "pressure" },
  ],
  places: [
    { label: "Kathmandu Valley", slug: "/search?city=kathmandu" },
    { label: "Pokhara", slug: "/search?city=pokhara" },
    { label: "Outside Kathmandu", slug: "/search?city=outside" },
  ],
};

export const TRENDING_SEARCHES = [
  "csit under 10 lakh",
  "colleges with good labs",
  "bba kathmandu",
  "complaints about attendance",
  "pokhara university colleges",
  "be computer fees",
  "nursing colleges outside kathmandu",
  "relaxed attendance colleges",
];