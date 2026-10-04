/**
 * Campus Nepal — data layer.
 *
 * Everything the frontend renders lives here: colleges, students, posts,
 * replies, events and trends. The feed is the product: students who have
 * already lived the consequences — fees, attendance, labs, hostels, results
 * — telling newcomers what to do and why. Flairs carry that framing:
 * Review, Advice, Warning, Question, Campus Life.
 *
 * No backend yet; the client store (see src/components/social/store.tsx)
 * seeds itself from these exports and mutates local copies on interaction.
 * When the Supabase pipeline goes live, only this module changes shape —
 * the components render `FeedPost`, not `Post`.
 */

export interface College {
  slug: string;
  name: string;
  city: string;
  category: string;
  university: string;
  members: number;
  active: number;
  monogram: string;
  accent: string;
  about: string;
  verified?: boolean;
}

export interface Student {
  username: string;
  name: string;
  avatar?: string;
  monogram?: string;
  college: string;
  program: string;
  bio: string;
  verified?: boolean;
  official?: boolean;
  joined: string;
}

export type Flair = "Review" | "Question" | "Advice" | "Warning" | "Campus Life";

export interface Post {
  id: string;
  author: string; // username; empty when anonymous
  college: string; // college slug
  content: string;
  timeAgo: string;
  likes: number;
  reposts: number;
  flair?: Flair;
  anonymous?: boolean;
  tags?: string[];
  /** Set when the post announces a campus event; links the card to /events#id. */
  eventId?: string;
}

export interface Reply {
  id: string;
  postId: string;
  author: string;
  parent?: string;
  content: string;
  timeAgo: string;
  likes: number;
}

export interface CampusEvent {
  id: string;
  title: string;
  college: string;
  weekday: string;
  day: string;
  month: string;
  time: string;
  location: string;
  going: number;
  description?: string;
}

export interface Trend {
  tag: string;
  posts: number;
  context: string;
}

/* ------------------------------------------------------------------ */
/* Colleges                                                            */
/* ------------------------------------------------------------------ */

export const COLLEGES: College[] = [
  {
    slug: "pulchowk-campus",
    name: "Pulchowk Campus",
    city: "Lalitpur",
    category: "Engineering",
    university: "Tribhuvan University",
    members: 12800,
    active: 2400,
    monogram: "PC",
    accent: "#385898",
    about:
      "The Institute of Engineering's flagship campus. Loud canteen, quiet library, and the strongest alumni network in the country.",
    verified: true,
  },
  {
    slug: "kathmandu-university",
    name: "Kathmandu University",
    city: "Dhulikhel",
    category: "University",
    university: "Kathmandu University",
    members: 9400,
    active: 1800,
    monogram: "KU",
    accent: "#6b4f32",
    about:
      "The hillside campus at Dhulikhel — fog in the winter, mountain light in the morning, and a hackathon every semester.",
    verified: true,
  },
  {
    slug: "st-xaviers-college",
    name: "St. Xavier's College",
    city: "Kathmandu",
    category: "College",
    university: "Tribhuvan University",
    members: 6100,
    active: 1200,
    monogram: "SX",
    accent: "#5f7f68",
    about:
      "Maitighar's own. Management, IT and social work — plus a freshers' night the whole city hears about.",
    verified: true,
  },
  {
    slug: "tri-chandra-campus",
    name: "Tri-Chandra Campus",
    city: "Kathmandu",
    category: "Campus",
    university: "Tribhuvan University",
    members: 8200,
    active: 950,
    monogram: "TC",
    accent: "#8a4a3a",
    about:
      "Nepal's oldest campus. Ghantaghar next door, a century of stories inside every wall.",
  },
  {
    slug: "padma-kanya-campus",
    name: "Padma Kanya Campus",
    city: "Kathmandu",
    category: "Campus",
    university: "Tribhuvan University",
    members: 5400,
    active: 800,
    monogram: "PK",
    accent: "#7a4c74",
    about:
      "Bagbazar's women's campus — the first of its kind, and still the loudest debate society in town.",
  },
  {
    slug: "prithvi-narayan-campus",
    name: "Prithvi Narayan Campus",
    city: "Pokhara",
    category: "Campus",
    university: "Tribhuvan University",
    members: 7100,
    active: 700,
    monogram: "PN",
    accent: "#5f6b4f",
    about:
      "The largest campus in the valley of lakes. Classes in the morning, Lakeside by evening.",
  },
  {
    slug: "iaas-rampur",
    name: "IAAS Rampur Campus",
    city: "Chitwan",
    category: "Agriculture",
    university: "Tribhuvan University",
    members: 3200,
    active: 410,
    monogram: "IA",
    accent: "#6b6b32",
    about:
      "Where Nepal learns to feed itself. Research farms, seed labs and very early mornings.",
  },
  {
    slug: "mahendra-multiple-campus",
    name: "Mahendra Multiple Campus",
    city: "Dharan",
    category: "Campus",
    university: "Tribhuvan University",
    members: 4300,
    active: 520,
    monogram: "MM",
    accent: "#325a5a",
    about:
      "The hill-town campus with the loudest student union in the east.",
  },
  {
    slug: "purbanchal-university",
    name: "Purbanchal University",
    city: "Biratnagar",
    category: "University",
    university: "Purbanchal University",
    members: 3800,
    active: 360,
    monogram: "PU",
    accent: "#4a4a7a",
    about: "The east's own university, growing fast by the highway.",
  },
  {
    slug: "nepal-engineering-college",
    name: "Nepal Engineering College",
    city: "Bhaktapur",
    category: "Engineering",
    university: "Pokhara University",
    members: 2900,
    active: 480,
    monogram: "NE",
    accent: "#54476b",
    about:
      "Changunarayan's engineering campus — brick, code and concrete, with the heritage of Bhaktapur a walk away.",
  },
];

/* ------------------------------------------------------------------ */
/* Students                                                            */
/* ------------------------------------------------------------------ */

export const ME = "aarav";

export const STUDENTS: Student[] = [
  {
    username: "aarav",
    name: "Aarav Shrestha",
    avatar: "/avatars/u01.jpg",
    college: "pulchowk-campus",
    program: "Computer Engineering · 3rd year",
    bio: "Pulchowk, 3rd year. I make coffee and deadline excuses. Occasionally code.",
    joined: "September 2024",
  },
  {
    username: "prerana",
    name: "Prerana Karki",
    avatar: "/avatars/u03.jpg",
    college: "kathmandu-university",
    program: "Architecture · 4th year",
    bio: "Drawing buildings that will never be built. Dhulikhel fog enthusiast.",
    verified: true,
    joined: "August 2023",
  },
  {
    username: "bishal",
    name: "Bishal Thapa",
    avatar: "/avatars/u02.jpg",
    college: "pulchowk-campus",
    program: "Electrical Engineering · 2nd year",
    bio: "Load-shedding survivor. Ask me about circuits or canteen samosas.",
    joined: "October 2024",
  },
  {
    username: "anisha",
    name: "Anisha Gurung",
    avatar: "/avatars/u05.jpg",
    college: "st-xaviers-college",
    program: "BBA · 3rd year",
    bio: "St. Xavier's event committee. If it's loud and on campus, I probably organized it.",
    joined: "November 2023",
  },
  {
    username: "sujan",
    name: "Sujan Tamang",
    avatar: "/avatars/u04.jpg",
    college: "tri-chandra-campus",
    program: "Physics · 2nd year",
    bio: "Tri-Chandra physics. The lab equipment is older than my dad.",
    joined: "September 2024",
  },
  {
    username: "priya",
    name: "Priya Maharjan",
    avatar: "/avatars/u06.jpg",
    college: "padma-kanya-campus",
    program: "BA English · 3rd year",
    bio: "Padma Kanya English lit. I edit the campus newsletter. Opinions are my own.",
    verified: true,
    joined: "July 2023",
  },
  {
    username: "rohan",
    name: "Rohan K.C.",
    avatar: "/avatars/u07.jpg",
    college: "pulchowk-campus",
    program: "Civil Engineering · 4th year",
    bio: "Civil engineering. I judge buildings before I judge people.",
    joined: "August 2022",
  },
  {
    username: "nischal",
    name: "Nischal Bhandari",
    avatar: "/avatars/u09.jpg",
    college: "kathmandu-university",
    program: "Computer Science · 3rd year",
    bio: "KU CS. Hackathon regular, sleep irregular.",
    joined: "October 2023",
  },
  {
    username: "sneha",
    name: "Sneha Pradhan",
    avatar: "/avatars/u08.jpg",
    college: "st-xaviers-college",
    program: "Biotechnology · 2nd year",
    bio: "Bio lab, then coffee, then more lab. Maitighar, Kathmandu.",
    joined: "September 2024",
  },
  {
    username: "aayush",
    name: "Aayush Poudel",
    avatar: "/avatars/u11.jpg",
    college: "prithvi-narayan-campus",
    program: "BSc CSIT · 3rd year",
    bio: "Pokhara. Lakeside is my second classroom.",
    joined: "August 2023",
  },
  {
    username: "sarmila",
    name: "Sarmila Rai",
    avatar: "/avatars/u10.jpg",
    college: "iaas-rampur",
    program: "Agriculture · 3rd year",
    bio: "IAAS Rampur. My plants have better attendance than my classmates.",
    joined: "November 2023",
  },
  {
    username: "dipesh",
    name: "Dipesh Neupane",
    avatar: "/avatars/u13.jpg",
    college: "mahendra-multiple-campus",
    program: "Management · 2nd year",
    bio: "Dharan. The canteen chatpate budget is unlimited, unlike my attendance.",
    joined: "October 2024",
  },
  {
    username: "manisha",
    name: "Manisha Shrestha",
    avatar: "/avatars/u12.jpg",
    college: "nepal-engineering-college",
    program: "Architecture · 3rd year",
    bio: "NEC, Changunarayan. Measuring old buildings for fun.",
    joined: "September 2023",
  },
  {
    username: "pulchowk",
    name: "Pulchowk Campus",
    monogram: "PC",
    college: "pulchowk-campus",
    program: "Official account",
    bio: "Notices, events and everything happening at Pulchowk Campus, Lalitpur.",
    verified: true,
    official: true,
    joined: "January 2023",
  },
  {
    username: "kuccs",
    name: "KU Computer Club",
    monogram: "KU",
    college: "kathmandu-university",
    program: "Student club",
    bio: "Kathmandu University Computer Club — hackathons, workshops and very long organizer meetings.",
    verified: true,
    official: true,
    joined: "March 2023",
  },
];

/* ------------------------------------------------------------------ */
/* Posts — the review feed                                             */
/* ------------------------------------------------------------------ */

export const POSTS: Post[] = [
  {
    id: "p1",
    author: "bishal",
    college: "pulchowk-campus",
    content:
      "Does anyone know whether the exam schedule has been published yet? The notice board still shows the old one and the department office is closed till Sunday.",
    timeAgo: "2h",
    likes: 47,
    reposts: 3,
    flair: "Question",
    tags: ["TUExams"],
  },
  {
    id: "p2",
    author: "nischal",
    college: "kathmandu-university",
    content:
      "Anyone from KU joining the hackathon this weekend? Our team still needs one more designer who can actually use Figma. Snacks and stickers covered.",
    timeAgo: "5h",
    likes: 128,
    reposts: 21,
    flair: "Campus Life",
    tags: ["KUHackathon"],
  },
  {
    id: "p3",
    author: "",
    college: "pulchowk-campus",
    content:
      "Best place near Pulchowk to study after 7pm? Library closes too early and my hostel room turns into a sauna by evening. Budget: one cold drink.",
    timeAgo: "3h",
    likes: 89,
    reposts: 12,
    anonymous: true,
    flair: "Question",
  },
  {
    id: "p4",
    author: "rohan",
    college: "pulchowk-campus",
    content:
      "Four years at Pulchowk, the honest receipt. What the brochure calls 'holistic development' is mostly you figuring things out with three friends and a borrowed tutorial. Attendance rules are enforced when the board demands it and forgotten when it doesn't. The labs work about as often as the canteen's chai is hot. But the alumni network is real — my internship came from a senior I met at a robotics club session in year two, not from anything the placement cell did. So: join one club that builds things, befriend the seniors, and treat the classroom as the second priority. It sounds wrong. It is what happened.",
    timeAgo: "1d",
    likes: 356,
    reposts: 78,
    flair: "Review",
    tags: ["WishIKnew"],
  },
  {
    id: "p5",
    author: "aarav",
    college: "pulchowk-campus",
    content:
      "Looking for second-year CS students who want to build something together — a clean little app for campus notices, since the notice boards clearly aren't working. Reply here or find me at the library, second floor, by the window.",
    timeAgo: "6h",
    likes: 34,
    reposts: 6,
    flair: "Campus Life",
  },
  {
    id: "p6",
    author: "sujan",
    college: "tri-chandra-campus",
    content:
      "Warning for anyone choosing a campus for the science: one oscilloscope for thirty students in today's practical. We took turns pretending to adjust knobs. I love this place — but if working labs matter for your program, walk the actual labs during a live practical before you pay the admission fee. Brochure photos are from 2016 and a better day.",
    timeAgo: "8h",
    likes: 173,
    reposts: 41,
    flair: "Warning",
  },
  {
    id: "p7",
    author: "pulchowk",
    college: "pulchowk-campus",
    content:
      "Tech Meetup — October 18, 4 PM at the main auditorium. Three founders, all campus alumni, and no slides longer than ten pages. Free chai from the robotics club.",
    timeAgo: "4h",
    likes: 92,
    reposts: 38,
    flair: "Campus Life",
    eventId: "e2",
  },
  {
    id: "p8",
    author: "sneha",
    college: "st-xaviers-college",
    content:
      "The lab printer has been “under maintenance” for three weeks. My report is due tomorrow. I am calm and completely normal about this.",
    timeAgo: "12h",
    likes: 214,
    reposts: 41,
    flair: "Campus Life",
  },
  {
    id: "p9",
    author: "prerana",
    college: "kathmandu-university",
    content:
      "KU, from first year to final year, honestly: the real product isn't the degree, it's the continuous assessment system. There is no 'exam season panic' because there is no exam season — just deadlines that actually move you. It costs more, and the hill fog costs you your laundry twice a winter. What I'd tell anyone deciding: if you self-manage well, save the fee money and go TU. If you need structure to survive, KU's structure is genuinely worth it. That's the whole decision.",
    timeAgo: "9h",
    likes: 289,
    reposts: 64,
    flair: "Review",
    tags: ["WishIKnew"],
  },
  {
    id: "p10",
    author: "kuccs",
    college: "kathmandu-university",
    content:
      "KU Hackathon logistics, final: 36 hours, 42 teams, and exactly one working coffee machine in the auditorium block. Spectator passes at the gate from Saturday morning.",
    timeAgo: "10h",
    likes: 187,
    reposts: 52,
    flair: "Campus Life",
    tags: ["KUHackathon"],
    eventId: "e1",
  },
  {
    id: "p11",
    author: "anisha",
    college: "st-xaviers-college",
    content:
      "Things I actually tell juniors at St. Xavier's: pay the semester fee in the first week — the 'late fee' is real and it is Rs 5,000; the scholarship forms open for exactly nine days in Baishakh and nobody announces it twice; and the activity fee everyone complains about? Run for the student council and you'll see where every rupee goes. Consequences teach faster than advice, but advice is cheaper.",
    timeAgo: "1d",
    likes: 198,
    reposts: 45,
    flair: "Advice",
  },
  {
    id: "p12",
    author: "sarmila",
    college: "iaas-rampur",
    content:
      "Reviewing my own program before the entrance applications open: agriculture at IAAS is early mornings, real research farms, and professors who know your name. The job market is quieter than IT but steadier — every agro company, every NGO, every district office needs people who understand soil. If you want the city startup track, this isn't it. If you want work that exists in every district of Nepal, you won't regret it.",
    timeAgo: "14h",
    likes: 121,
    reposts: 19,
    flair: "Review",
  },
  {
    id: "p13",
    author: "dipesh",
    college: "mahendra-multiple-campus",
    content:
      "It's that point of the semester where the library is fuller than the hostel. Some of these people I have genuinely never seen in class.",
    timeAgo: "16h",
    likes: 198,
    reposts: 33,
    flair: "Campus Life",
  },
  {
    id: "p14",
    author: "manisha",
    college: "nepal-engineering-college",
    content:
      "Three questions to ask before paying any private engineering admission — I learned each the expensive way. One: which lab courses get cancelled this year, and what replaces them? Two: is the 'internship support' a list of companies or a person who answers the phone? Three: what did the fee look like three years ago, because the notice board only shows this year's. Any college that dodges these three is answering for you.",
    timeAgo: "1d",
    likes: 264,
    reposts: 71,
    flair: "Advice",
    tags: ["Internships"],
  },
  {
    id: "p15",
    author: "aayush",
    college: "prithvi-narayan-campus",
    content:
      "Honest Pokhara campus review since everyone asks: mornings in class, evenings at Lakeside, and the semester fee bump arrives every year like festival season. Hostels near the campus are cheap; the wifi in them is decorative. The teaching is solid in the core departments, patchy in the electives. Best part isn't academic — you learn to plan your own projects because nobody will plan them for you. Come for the fees, stay because you'll actually like your batch.",
    timeAgo: "20h",
    likes: 156,
    reposts: 27,
    flair: "Review",
  },
  {
    id: "p16",
    author: "priya",
    college: "padma-kanya-campus",
    content:
      "Advice I wish someone had given me in first year: join exactly one club, not four. I joined the debate society and the newsletter, and one of them taught me to write under deadline and the other taught me I hate arguing on Tuesdays. Clubs are where the CV actually comes from — every internship interview I've had asked about the newsletter, none asked about my CGPA.",
    timeAgo: "18h",
    likes: 231,
    reposts: 52,
    flair: "Advice",
  },
  {
    id: "p17",
    author: "aarav",
    college: "pulchowk-campus",
    content:
      "Valley shield semifinal from the north stand — we won 2–1 and my voice is gone. Whoever brings the drums to the final: you are the real MVP.",
    timeAgo: "1d",
    likes: 121,
    reposts: 17,
    flair: "Campus Life",
  },
  {
    id: "p18",
    author: "",
    college: "tri-chandra-campus",
    content:
      "Paying the 'brand' fee for a management degree, an honest account: the placement cell forwarded my CV to the same three companies everyone uses. What got me the job was the internship I arranged myself in year two, from a lead I found at a Kathmandu meetup. If you're paying 10 lakh plus, budget another 40 thousand for your own courses and travel — the college will not do that part, no matter what the brochure's placement statistics imply.",
    timeAgo: "2d",
    likes: 402,
    reposts: 118,
    anonymous: true,
    flair: "Warning",
    tags: ["Internships"],
  },
  {
    id: "p19",
    author: "nischal",
    college: "kathmandu-university",
    content:
      "KU vs TU for CSIT — is the fee gap worth it? Asking for my cousin who's choosing this month. Everyone says something different and nobody says what the extra money actually buys.",
    timeAgo: "3h",
    likes: 88,
    reposts: 14,
    flair: "Question",
    tags: ["FeeTalk"],
  },
  {
    id: "p20",
    author: "sneha",
    college: "st-xaviers-college",
    content:
      "Unsung survival skill: from day one, scan every form, receipt and marksheet into a Drive folder. My friend lost a semester because a form vanished in the office and she had no copy. Result delays, lost receipts, 'submit it again' — the system will eat your paperwork. Keep your own copies of everything.",
    timeAgo: "22h",
    likes: 317,
    reposts: 96,
    flair: "Advice",
  },
];

/* ------------------------------------------------------------------ */
/* Replies                                                             */
/* ------------------------------------------------------------------ */

export const REPLIES: Reply[] = [
  {
    id: "r1",
    postId: "p1",
    author: "rohan",
    content:
      "Went up on the IoE board this morning. Check page three — they moved the CT week to the last week of the month.",
    timeAgo: "1h",
    likes: 22,
  },
  {
    id: "r2",
    postId: "p1",
    author: "aarav",
    parent: "r1",
    content: "Page three? Who formats a schedule like that. Thank you, though.",
    timeAgo: "45m",
    likes: 8,
  },
  {
    id: "r3",
    postId: "p3",
    author: "anisha",
    content:
      "The juice shop on the corner has a back room and nobody bothers you. Order the fresh lime and tip well.",
    timeAgo: "2h",
    likes: 31,
  },
  {
    id: "r4",
    postId: "p3",
    author: "sujan",
    content:
      "The stationery shop by the main gate stays open till late and the uncle lets regulars sit. It has carried me through every CT.",
    timeAgo: "2h",
    likes: 18,
  },
  {
    id: "r5",
    postId: "p4",
    author: "aarav",
    content:
      "The robotics club line is painfully accurate. Half of my batch's jobs trace back to one club room on the third floor.",
    timeAgo: "20h",
    likes: 34,
  },
  {
    id: "r6",
    postId: "p4",
    author: "bishal",
    parent: "r5",
    content:
      "Seconded. Also: the library second floor by the window is the only quiet zone that survives exam season.",
    timeAgo: "18h",
    likes: 12,
  },
  {
    id: "r7",
    postId: "p2",
    author: "sneha",
    content: "Our bio team will fight you for that designer. We bring home-made snacks.",
    timeAgo: "4h",
    likes: 14,
  },
  {
    id: "r8",
    postId: "p2",
    author: "nischal",
    parent: "r7",
    content: "Home-made snacks are a legitimate negotiation lever. DM open.",
    timeAgo: "3h",
    likes: 6,
  },
  {
    id: "r9",
    postId: "p10",
    author: "aarav",
    content: "Coffee machine count is always a leading indicator of hackathon chaos.",
    timeAgo: "8h",
    likes: 19,
  },
  {
    id: "r10",
    postId: "p7",
    author: "bishal",
    content:
      "Last meetup's chai ran out in ten minutes. Strategic seating advised — or bring your own thermos.",
    timeAgo: "3h",
    likes: 11,
  },
  {
    id: "r11",
    postId: "p5",
    author: "nischal",
    content:
      "Second-year CS here — interested. Are you thinking RSS from the department sites or crowd-pushed notices?",
    timeAgo: "5h",
    likes: 9,
  },
  {
    id: "r12",
    postId: "p13",
    author: "sujan",
    content: "The library during exams is just a hostel with better lighting.",
    timeAgo: "12h",
    likes: 27,
  },
  {
    id: "r13",
    postId: "p8",
    author: "priya",
    content: "The PK printer also died, but honestly nobody noticed. Solidarity.",
    timeAgo: "10h",
    likes: 16,
  },
  {
    id: "r14",
    postId: "p6",
    author: "manisha",
    content:
      "This is why my department makes first-years sign up for lab demos in week one. If they can't show you a working practical, that IS the review.",
    timeAgo: "6h",
    likes: 21,
  },
  {
    id: "r15",
    postId: "p9",
    author: "nischal",
    content:
      "As someone who transferred in: the structure is real, but so is the fog. Bring a heater and a plan.",
    timeAgo: "7h",
    likes: 28,
  },
  {
    id: "r16",
    postId: "p11",
    author: "sneha",
    content:
      "The scholarship window being nine days is the most true and most unfair sentence on this app.",
    timeAgo: "22h",
    likes: 45,
  },
  {
    id: "r17",
    postId: "p12",
    author: "aayush",
    content:
      "My cousin does agriculture at IAAS — can confirm the professors-know-your-name part. Rare and worth a lot.",
    timeAgo: "12h",
    likes: 17,
  },
  {
    id: "r18",
    postId: "p14",
    author: "rohan",
    content:
      "Question two is the one. A phone number that gets answered tells you more than any ranking.",
    timeAgo: "22h",
    likes: 39,
  },
  {
    id: "r19",
    postId: "p15",
    author: "dipesh",
    content: "'The wifi in them is decorative' — the most honest five words ever posted here.",
    timeAgo: "18h",
    likes: 52,
  },
  {
    id: "r20",
    postId: "p16",
    author: "anisha",
    content:
      "One club, done properly, beats four names on a form. Event committee taught me more than two semesters did.",
    timeAgo: "15h",
    likes: 24,
  },
  {
    id: "r21",
    postId: "p18",
    author: "priya",
    content:
      "The 'same three companies' detail is why I stopped believing placement posters. Ask for the partner list, not the percentage.",
    timeAgo: "1d",
    likes: 61,
  },
  {
    id: "r22",
    postId: "p18",
    author: "bishal",
    parent: "r21",
    content:
      "And ask a final-year student, not the admission desk. The admission desk has never met the placement cell.",
    timeAgo: "1d",
    likes: 33,
  },
  {
    id: "r23",
    postId: "p19",
    author: "rohan",
    content:
      "What the gap buys: enforced deadlines, better-recorded marks, and a campus that answers email. Whether that's 3x worth it depends on how self-driven your cousin is.",
    timeAgo: "2h",
    likes: 25,
  },
  {
    id: "r24",
    postId: "p19",
    author: "prerana",
    content:
      "KU student here — see my post above. The structure is the product. If your cousin needs it, it's worth it. If not, save the money.",
    timeAgo: "1h",
    likes: 19,
  },
  {
    id: "r25",
    postId: "p20",
    author: "priya",
    content:
      "Also photograph the filled form BEFORE handing it in. The office copy is theoretical until results week.",
    timeAgo: "20h",
    likes: 58,
  },
];

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export const EVENTS: CampusEvent[] = [
  {
    id: "e1",
    title: "KU Hackathon",
    college: "kathmandu-university",
    weekday: "Wed",
    day: "14",
    month: "Oct",
    time: "9:00 AM",
    location: "Central Auditorium, Dhulikhel",
    going: 214,
    description: "36 hours, 42 teams and one very loud auditorium.",
  },
  {
    id: "e2",
    title: "Tech Meetup",
    college: "pulchowk-campus",
    weekday: "Sun",
    day: "18",
    month: "Oct",
    time: "4:00 PM",
    location: "Main Auditorium, Pulchowk",
    going: 96,
    description: "Three campus founders on what they'd do differently.",
  },
  {
    id: "e3",
    title: "Freshers' Night",
    college: "st-xaviers-college",
    weekday: "Wed",
    day: "22",
    month: "Oct",
    time: "5:30 PM",
    location: "College Grounds, Maitighar",
    going: 178,
    description: "Music, momo, and the traditional seniors vs freshers quiz.",
  },
  {
    id: "e4",
    title: "Inter-College Football Final",
    college: "tri-chandra-campus",
    weekday: "Mon",
    day: "26",
    month: "Oct",
    time: "2:00 PM",
    location: "Dashrath Stadium, Tripureshwor",
    going: 341,
    description: "Tri-Chandra vs Pulchowk for the valley shield.",
  },
  {
    id: "e5",
    title: "Portfolio Review — Architecture Studio",
    college: "nepal-engineering-college",
    weekday: "Thu",
    day: "29",
    month: "Oct",
    time: "1:00 PM",
    location: "Studio Block, Changunarayan",
    going: 38,
    description: "Third-year sheets, external jurors and honest feedback.",
  },
  {
    id: "e6",
    title: "Agri Science Fair",
    college: "iaas-rampur",
    weekday: "Mon",
    day: "2",
    month: "Nov",
    time: "10:00 AM",
    location: "Research Farm, Rampur",
    going: 64,
    description: "Student plots, seed swaps and the famous corn roast.",
  },
];

/* ------------------------------------------------------------------ */
/* Trends                                                              */
/* ------------------------------------------------------------------ */

export const TRENDS: Trend[] = [
  { tag: "WishIKnew", posts: 1521, context: "What seniors would tell their first-year selves" },
  { tag: "TUExams", posts: 1248, context: "Schedule season across TU campuses" },
  { tag: "KUHackathon", posts: 876, context: "36 hours of building in Dhulikhel" },
  { tag: "Internships", posts: 2103, context: "Where everyone is applying this winter" },
  { tag: "Freshers", posts: 934, context: "Orientation week at St. Xavier's" },
  { tag: "HostelLife", posts: 612, context: "Canteen rankings and 2 a.m. Maggi" },
];

/* ------------------------------------------------------------------ */
/* Resolved view models                                                */
/* ------------------------------------------------------------------ */

/** A post joined with its author and college — exactly what a card renders. */
export interface FeedPost {
  id: string;
  name: string;
  handle: string;
  collegeSlug: string;
  collegeName: string;
  location: string;
  time: string;
  text: string;
  likes: number;
  replies: number;
  reposts: number;
  avatar?: string;
  monogram?: string;
  verified?: boolean;
  anonymous?: boolean;
  flair?: Flair;
  tags?: string[];
  /** Id + title of the campus event this post announces, when it has one. */
  eventId?: string;
  eventTitle?: string;
}

export interface FeedReply {
  id: string;
  name: string;
  handle: string;
  time: string;
  body: string;
  likes: number;
  avatar?: string;
  monogram?: string;
  verified?: boolean;
}

export function replyCount(postId: string): number {
  return REPLIES.filter((r) => r.postId === postId).length;
}

export function resolvePost(post: Post): FeedPost {
  const student = post.author ? STUDENTS.find((s) => s.username === post.author) : undefined;
  const college = COLLEGES.find((c) => c.slug === post.college);
  return {
    id: post.id,
    name: post.anonymous || !student ? "Anonymous" : student.name,
    handle: post.anonymous || !student ? "campusghost" : student.username,
    collegeSlug: post.college,
    collegeName: college?.name ?? post.college,
    location: college?.city ?? "Nepal",
    time: post.timeAgo,
    text: post.content,
    likes: post.likes,
    replies: replyCount(post.id),
    reposts: post.reposts,
    avatar: post.anonymous || !student ? undefined : student.avatar,
    monogram: !post.anonymous ? student?.monogram : undefined,
    verified: !post.anonymous && student?.verified,
    anonymous: post.anonymous,
    flair: post.flair,
    tags: post.tags,
    eventId: post.eventId,
    eventTitle: post.eventId
      ? EVENTS.find((event) => event.id === post.eventId)?.title
      : undefined,
  };
}

export function resolveReply(reply: Reply): FeedReply {
  const student = STUDENTS.find((s) => s.username === reply.author);
  return {
    id: reply.id,
    name: student?.name ?? reply.author,
    handle: reply.author,
    time: reply.timeAgo,
    body: reply.content,
    likes: reply.likes,
    avatar: student?.avatar,
    monogram: student?.monogram,
    verified: student?.verified,
  };
}

export const FEED_POSTS: FeedPost[] = POSTS.map(resolvePost);

export const feedPostById = (id: string) => FEED_POSTS.find((p) => p.id === id);
export const postsForCollege = (slug: string) =>
  FEED_POSTS.filter((p) => p.collegeSlug === slug);
export const postsByAuthor = (username: string) =>
  POSTS.filter((p) => p.author === username).map(resolvePost);
export const repliesFor = (postId: string) =>
  REPLIES.filter((r) => r.postId === postId).map(resolveReply);

/* ------------------------------------------------------------------ */
/* College briefing — the answer layer over the campus's own posts     */
/* ------------------------------------------------------------------ */

const TOPIC_DEFS: { id: string; label: string; pattern: RegExp }[] = [
  { id: "fees", label: "Fees & costs", pattern: /\bfee|fees\b|lakh|rs\s?\d|cost|budget|scholarship/i },
  { id: "labs", label: "Labs & facilities", pattern: /\blab|labs\b|equipment|oscilloscope|printer|wifi|library/i },
  { id: "attendance", label: "Attendance", pattern: /attendance|75%|80%|present\b/i },
  { id: "outcomes", label: "Jobs & internships", pattern: /placement|internship|\bjob|jobs\b|career|alumni|cv\b/i },
  { id: "hostel", label: "Hostel & food", pattern: /hostel|canteen|momo|khaja|mess\b/i },
  { id: "exams", label: "Exams & results", pattern: /exam|result|marksheet|schedule|\bct\b|semester/i },
];

/** The question a junior is really asking when a theme comes up. */
const THEME_QUESTIONS: Record<string, string> = {
  fees: "Is the fee worth it?",
  labs: "Are the labs and spaces actually usable?",
  attendance: "How strict is attendance, really?",
  outcomes: "Does this campus get you hired?",
  hostel: "Can you survive the hostel and the canteen?",
  exams: "How do exams and results actually run?",
};

export interface BriefingItem {
  /** Theme id behind the answer (internal). */
  id: string;
  /** The question a junior brings to this campus. */
  question: string;
  /** The strongest sentence the campus's own posts offer as an answer. */
  verdict: string;
  /** The post the verdict came from — the door into the conversation. */
  postId: string;
  authorName: string;
  /** Engagement line, e.g. "356 likes · 78 reposts · 2 replies". */
  engagement: string;
  /** The shape of the conversation, e.g. "2 reviews · 1 warning". */
  spread: string;
  /** How many posts the answer is drawn from. */
  total: number;
}

/**
 * Pick the most load-bearing sentence for a verdict: prefer a themed
 * sentence when one is reasonably sized, else the opening sentence; trim
 * on a word boundary.
 */
function verdictSentence(content: string, pattern: RegExp, max = 170): string {
  const sentences = content.match(/[^.!?]+[.!?]+["')\]]?/g) ?? [content];
  const themed = sentences.find(
    (s) => pattern.test(s) && s.trim().length <= max + 40,
  );
  const raw = (themed ?? sentences[0]).trim();
  if (raw.length <= max) return raw;
  const cut = raw.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/**
 * The campus briefing. Clusters a college's posts into themes, scores
 * each cluster by conversation weight (replies count triple — replies ARE
 * the conversation; likes, reposts and open questions add on), and
 * returns the top three as junior questions with the strongest verdict
 * sentence drawn from the loudest post. No tags in the UI — this is a
 * doorway into threads, not a filter.
 */
/** Flair names that pluralize honestly (never "campus lifes"). */
const FLAIR_PLURALS: Record<string, string> = {
  review: "reviews",
  warning: "warnings",
  question: "questions",
  advice: "advice",
  "campus life": "campus-life posts",
};

export function collegeBriefing(slug: string): BriefingItem[] {
  const posts = POSTS.filter((p) => p.college === slug);
  const clusters = TOPIC_DEFS.map((def) => {
    const matched = posts.filter((p) => def.pattern.test(p.content));
    const weight =
      matched.reduce(
        (sum, p) => sum + p.likes + 3 * replyCount(p.id) + 2 * p.reposts,
        0,
      ) * (matched.some((p) => p.flair === "Question") ? 1.15 : 1);
    return { def, matched, weight };
  })
    .filter(({ matched }) => matched.length >= 2)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);

  // One voice per row: once a post answers a higher-ranked question, the
  // next theme draws from its next-best post, so the briefing doesn't
  // quote the same senior three times.
  const used = new Set<string>();

  return clusters.map(({ def, matched }) => {
    const ranked = [...matched].sort(
      (a, b) =>
        b.likes + 3 * replyCount(b.id) + 2 * b.reposts -
        (a.likes + 3 * replyCount(a.id) + 2 * a.reposts),
    );
    const top = ranked.find((p) => !used.has(p.id)) ?? ranked[0];
    used.add(top.id);
    const resolved = resolvePost(top);
    const replies = replyCount(top.id);
    const flairCounts = new Map<string, number>();
    for (const p of matched) {
      if (p.flair) {
        const key = p.flair.toLowerCase();
        flairCounts.set(key, (flairCounts.get(key) ?? 0) + 1);
      }
    }
    const spread = [...flairCounts.entries()]
      .slice(0, 3)
      .map(([flair, count]) =>
        count === 1
          ? `1 ${flair}`
          : `${count} ${FLAIR_PLURALS[flair] ?? flair}`,
      )
      .join(" · ");
    return {
      id: def.id,
      question: THEME_QUESTIONS[def.id] ?? def.label,
      verdict: verdictSentence(top.content, def.pattern),
      postId: top.id,
      authorName: resolved.name,
      engagement: `${formatCount(top.likes)} likes · ${formatCount(top.reposts)} reposts · ${replies} ${replies === 1 ? "reply" : "replies"}`,
      spread,
      total: matched.length,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Lookups + formatting                                                */
/* ------------------------------------------------------------------ */

export const collegeBySlug = (slug: string) => COLLEGES.find((c) => c.slug === slug);
export const studentByUsername = (username: string) =>
  STUDENTS.find((s) => s.username === username);

export const CITIES = [
  "Kathmandu",
  "Lalitpur",
  "Bhaktapur",
  "Pokhara",
  "Biratnagar",
  "Dharan",
  "Chitwan",
  "Other",
];

export const UNIVERSITIES = [
  "Tribhuvan University",
  "Kathmandu University",
  "Pokhara University",
  "Purbanchal University",
  "Other",
];

export function formatCount(n: number): string {
  if (n >= 1000) {
    const k = n / 1000;
    // 12.8K, not 13K — the numbers are part of the content.
    const rounded = k >= 100 ? Math.round(k) : Math.round(k * 10) / 10;
    return `${rounded}K`;
  }
  return String(n);
}

export function formatExact(n: number): string {
  return n.toLocaleString("en-US");
}
