import type { Thread } from "./types";

// DEMO DATA

const RAW_THREADS: Omit<Thread, "replyCount">[] = [
  {
    id: "t-ar-1",
    collegeId: "aarambh",
    slug: "aarambh-is-1-lakh-worth",
    title: "Is Aarambh worth Rs 160k/yr? Chautari is cheaper… wait, no it isn't",
    body: "Comparing Aarambh CSIT (~Rs 6.4L total) against Palpa Institute CSIT (~Rs 5.2L). Aarambh labs are the talk. Palpa is meh on labs but has friends of my parents. What actually matters for job outcomes?",
    author: "sujanbasnet",
    tier: "community",
    time: "2h ago",
    votes: 34,
    tag: "worth-the-fee",
    replies: [
      { id: "r1", author: "bishesh_31", tier: "verified-current", time: "1h ago", votes: 18, verified: true, body: "Labs here are worth the price gap alone. You can't put a price on equipment that works when you need it at 3 AM for a deadline. The rest of the fee goes to a culture you actually use." },
      { id: "r2", author: "kite.kat", tier: "community", time: "45m ago", votes: 6, body: "Counterpoint: if you're self-learning anyway (and you will be), cheaper college + better laptop = same outcome. People overrate labs." },
      { id: "r3", author: "dipesh.adh", tier: "verified-alumni", time: "20m ago", votes: 11, verified: true, body: "Alum here. Labs matter for the first 6 months of the job hunt, network matters for the next 2 years. Aarambh gave me both at Rs 15k/yr more than the alternative I was choosing between." },
    ],
  },
  {
    id: "t-ar-2",
    collegeId: "aarambh",
    slug: "aarambh-attendance-rules",
    title: "How strict is attendance actually?",
    body: "My +2 had a 75% rule that was a war zone. Does Aarambh actually enforce the 80% TU rule or is it vibes-based?",
    author: "nisha.dhamala",
    tier: "community",
    time: "1d ago",
    votes: 21,
    tag: "attendance",
    replies: [
      { id: "r1", author: "suchitra_ps", tier: "verified-current", time: "20h ago", votes: 12, verified: true, body: "Real enforcement but flexible. Missing the 7 AM theory because of the buggy is a tolerance-boundary situation. Missing labs regularly WILL catch up with you before university exams." },
      { id: "r2", author: "random_rohan", tier: "community", time: "16h ago", votes: 4, body: "It's 80% for record, 60% in practice. Say it quietly." },
    ],
  },
  {
    id: "t-ch-1",
    collegeId: "chautari",
    slug: "chautari-fee-one-lakh-more",
    title: "Why did Chautari raise fees AGAIN? What do we get for it",
    body: "Rs 310k → Rs 340k in one calendar year. The campus AC works. The classroom AC works. What exactly am I getting for an extra 30k?",
    author: "sujit.kc",
    tier: "community",
    time: "5h ago",
    votes: 42,
    tag: "fees",
    replies: [
      { id: "r1", author: "milan_grg", tier: "verified-current", time: "4h ago", votes: 24, verified: true, body: "You're getting the brand so the alum network keeps working. I've made peace with it but plan the increases into your budget. Average ~7%/yr over the four years." },
      { id: "r2", author: "mira_pokhrel", tier: "community", time: "3h ago", votes: 9, body: "The 'activity fee' line moves every year without an activity. Ask student council to publish the budget. That's the only lever." },
      { id: "r3", author: "ravi_nk", tier: "verified-alumni", time: "2h ago", votes: 15, verified: true, body: "Alum. When I graduated it was Rs 230k. The fee curve steepens every year. Still worth it for the network — but negotiate scholarships early." },
    ],
  },
  {
    id: "t-ch-2",
    collegeId: "chautari",
    slug: "chautari-saturday-classes",
    title: "Are Saturday classes common?",
    body: "Heard they cancel weekdays and recover on Saturdays. Deal-breaker for me — I work weekends.",
    author: "amrit_bhl",
    tier: "community",
    time: "2d ago",
    votes: 15,
    tag: "schedule",
    replies: [
      { id: "r1", author: "sweekchha.s", tier: "verified-current", time: "1d ago", votes: 10, verified: true, body: "Happens every semester at least 3-4 times. Worse in the BBA stream than MBA. Come-to-work students find it very annoying." },
    ],
  },
  {
    id: "t-ku-1",
    collegeId: undefined,
    slug: "ku-vs-tu-csit",
    title: "KU vs TU for CSIT — is the fee gap worth it?",
    body: "KU (Dhulikhel) runs around 3-4x the TU fee for an 'engineering-grade' CSIT. People keep saying TU gateway colleges are fine. Someone settle it with data.",
    author: "bidhan.shrestha",
    tier: "community",
    time: "4h ago",
    votes: 67,
    tag: "computing",
    replies: [
      { id: "r1", author: "shreya_k", tier: "community", time: "3h ago", votes: 30, body: "KU's structure is the difference — continuous assessment, actual deadlines, no 'exam season' chaos. TU is 'how well can you self-manage four years'. Depends which human you are." },
      { id: "r2", author: "bishesh_31", tier: "verified-current", time: "2h ago", votes: 19, verified: true, body: "TU is cheaper by ~Rs 4-6L total and the best TU colleges have labs and teachers that compete. The difference is mostly in the systems, not the hardware. I chose the cheaper one and don't regret it." },
      { id: "r3", author: "ku_alum_2076", tier: "verified-alumni", time: "1h ago", votes: 14, verified: true, body: "KU alum here. The \u201cbetter\u201d is real on paper but you pay with 4 years of a stricter calendar. Both degrees get you interviews; KU time discipline helps more than the transcript." },
    ],
  },
  {
    id: "t-gl-2",
    collegeId: undefined,
    slug: "actually-good-csit-labs",
    title: "Which CSIT college actually has usable labs? (not the brochure labs)",
    body: "Every college says 'modern labs'. Which ones actually have machines that turn on, software that runs, and don't make you fight for a seat?",
    author: "prasanna.ggrn",
    tier: "community",
    time: "6h ago",
    votes: 51,
    tag: "labs",
    replies: [
      { id: "r1", author: "bishesh_31", tier: "verified-current", time: "5h ago", votes: 26, verified: true, body: "Aarambh, honestly. Public. I've heard good things about the Himalaya College setups in Putalisadak too but no first-hand." },
      { id: "r2", author: "aayush_lm", tier: "verified-current", time: "4h ago", votes: 12, verified: true, body: "Outside Kathmandu: Siddhartha in Butwal beats most Kathmandu colleges' labs. Machines are current, seats are enough." },
    ],
  },
  {
    id: "t-gl-3",
    collegeId: undefined,
    slug: "attendance-matter",
    title: "Does attendance actually matter this much?",
    body: "My whole relative network says 'attendance killed my friend's year'. Is it that serious at TU-affiliated colleges or is it batch-dependent?",
    author: "yubraj.dung",
    tier: "community",
    time: "1d ago",
    votes: 38,
    tag: "attendance",
    replies: [
      { id: "r1", author: "bibek_sth", tier: "verified-current", time: "20h ago", votes: 17, verified: true, body: "Engineering programs enforce it because the exam board requires it. Private colleges have soft quotas. The danger zone is the 80% TU rule at board level — colleges can't override it." },
      { id: "r2", author: "kan_alum77", tier: "verified-alumni", time: "15h ago", votes: 9, verified: true, body: "Campus-level attendance rules vary wildly. Ask in the college-specific threads, not global ones." },
    ],
  },
  {
    id: "t-gl-4",
    collegeId: undefined,
    slug: "bba-under-8-lakh",
    title: "Best BBA under 8 lakh (total) that doesn't feel like a scam?",
    body: "Budget constraint is real. Most 'brand' BBAs run past 12L. What's genuinely good under 8L total with the whole fee picture included?",
    author: "sagar.tmg",
    tier: "community",
    time: "8h ago",
    votes: 44,
    tag: "worth-the-fee",
    replies: [
      { id: "r1", author: "sweekchha.s", tier: "verified-current", time: "7h ago", votes: 21, verified: true, body: "Outside the mega-brands, most TU/Purbanchal BBMs and a few PU colleges land under 8L total. Check what's actually included — 'misc fee' is where the brand gap lives. Triveni in Birgunj is honest for the price." },
    ],
  },
  {
    id: "t-mak-1",
    collegeId: "makalu",
    slug: "makalu-ward-exposure",
    title: "How much actual ward time do nursing students get at Makalu?",
    body: "Brochure says 'clinical placements from semester five'. Two seniors told me different things. Fights in the comments please.",
    author: "rojina.mhr",
    tier: "community",
    time: "3d ago",
    votes: 19,
    tag: "clinical",
    replies: [
      { id: "r1", author: "sneha_rk", tier: "verified-current", time: "2d ago", votes: 11, verified: true, body: "It's real exposure but attendance-differentiated: go to every rotation and you'll do more. The students who skip rotations get the observation-only placements. There's a 'you get what you give' pattern." },
      { id: "r2", author: "prapti_s", tier: "verified-alumni", time: "1d ago", votes: 9, verified: true, body: "Alum. I did every rotation and my CV interviews went smoothly because I could actually talk about patients. Maximize exposure, don't skip." },
    ],
  },
  {
    id: "t-pash-1",
    collegeId: "pashupati",
    slug: "pashupati-result-delays-irritating",
    title: "Pashupati result delays — am I the only one who plans forms around them?",
    body: "My form deadlines pass before the previous result comes. People say this is normal for TU. Surely we can talk about it here.",
    author: "deepak.mzh",
    tier: "community",
    time: "1d ago",
    votes: 23,
    tag: "results",
    replies: [
      { id: "r1", author: "bibek_sth", tier: "verified-current", time: "22h ago", votes: 13, verified: true, body: "Not you. Year-2 mid-sems ran late this cycle too. The office 'escalates' and it resolves eventually. Keep your own scanned copies of everything." },
      { id: "r2", author: "aakriti_rauniyar", tier: "verified-current", time: "18h ago", votes: 6, verified: true, body: "Civil side slightly better. Still, plan every next semester in reverse." },
    ],
  },
  {
    id: "t-kan-1",
    collegeId: "kandara",
    slug: "kandara-wifi-polite-complaint",
    title: "Kandara Wi-Fi — anyone got it to work past 30 minutes?",
    body: "I love this campus but 20K students deserve better than 'Wi-Fi is pretend'. Anyone experimenting?",
    author: "bimal_pb",
    tier: "verified-current",
    time: "2d ago",
    votes: 27,
    tag: "internet",
    replies: [
      { id: "r1", author: "pratima_c", tier: "verified-current", time: "1d ago", votes: 8, verified: true, body: "It works best 6-9 AM when fewer people are on. That's not a recommendation, that's a workaround." },
    ],
  },
  {
    id: "t-gl-5",
    collegeId: undefined,
    slug: "islington-vs-herald-vs-chautari",
    title: "Islington vs Herald vs Chautari — computing-adjacent management, which one?",
    body: "All three claim networking and placements. Islington talks 'computing + business', Herald talks 'industry', Chautari talks 'network'. Who's actually telling the truth?",
    author: "kritika.walea",
    tier: "community",
    time: "3h ago",
    votes: 49,
    tag: "worth-the-fee",
    replies: [
      { id: "r1", author: "anusha.y", tier: "verified-current", time: "2h ago", votes: 15, verified: true, body: "Compare the internship pipelines, not the slogans. Chautari's leads are real but concentrated in Kathmandu finance. Ask each college for its partner list — the ones that share it are the honest ones." },
    ],
  },
];

/**
 * `replyCount` is derived, not stored. Hand-syncing a count against the array
 * it summarises is exactly how a room ends up claiming 23 replies while
 * showing three; deriving it makes that class of lie impossible.
 */
export const THREADS: Thread[] = RAW_THREADS.map((t) => ({
  ...t,
  replyCount: t.replies.length,
}));

export const threadsFor = (collegeId: string) =>
  THREADS.filter((t) => t.collegeId === collegeId);

export const GLOBAL_THREADS = THREADS.filter((t) => !t.collegeId);