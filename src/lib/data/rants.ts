import type { Rant } from "./types";

// DEMO WALL — every rant below is FICTION, written in the voice the wall
// is meant to carry. No real person said any of this. Real deployments
// start with an empty wall.

let n = 0;
function rant(
  college: string,
  mood: Rant["mood"],
  createdAt: string,
  body: string,
  felt = 0,
  hot: Record<string, number> = {},
): Rant {
  n += 1;
  return {
    id: `demo-${String(n).padStart(3, "0")}`,
    college,
    body,
    mood,
    felt,
    hot,
    flags: 0,
    hidden: false,
    createdAt,
  };
}

export const DEMO_RANTS: Rant[] = [
  // ---- aarambh (computing, Lalitpur) ----
  rant(
    "aarambh-college-of-computing",
    "furious",
    "2026-09-27T09:41:00+05:45",
    "Rs 1,60,000 a year and the \u201chigh-speed wifi\u201d is one router outside the admin block. I did the math. Per megabyte, that is a scam with a logo.",
    118,
    { 0: 74 },
  ),
  rant(
    "aarambh-college-of-computing",
    "spent",
    "2026-09-21T07:02:00+05:45",
    "7 AM classes. Every semester. Who decided teenagers code better at dawn? Show me the research or move the timetable.",
    87,
    { 1: 51 },
  ),
  rant(
    "aarambh-college-of-computing",
    "done",
    "2026-09-14T23:58:00+05:45",
    "Submitted my final year project at 11:58 PM. The \u201clab extension\u201d closes at 5. My home internet did this degree, honestly.",
    64,
  ),
  rant(
    "aarambh-college-of-computing",
    "furious",
    "2026-09-08T13:20:00+05:45",
    "They added a \u201cdevelopment fee\u201d this year. Development of what? The parking lot? Because that is still a swamp.",
    73,
  ),
  rant(
    "aarambh-college-of-computing",
    "numb",
    "2026-08-30T11:11:00+05:45",
    "Hacker in Residence position announced. It is the same sir who teaches DBMS, with a new LinkedIn title.",
    41,
  ),
  rant(
    "aarambh-college-of-computing",
    "fine",
    "2026-08-22T16:45:00+05:45",
    "Real talk: seniors run free hack nights every Friday and half my actual education happened there. The college just charges for the chairs.",
    95,
    { 0: 58 },
  ),

  // ---- chautari (management, Kathmandu) ----
  rant(
    "chautari-institute-of-management",
    "furious",
    "2026-09-28T18:30:00+05:45",
    "BBA fee went 2,90,000 to 3,40,000 in two years. My father's salary went up by exactly zero.",
    156,
    { 0: 102 },
  ),
  rant(
    "chautari-institute-of-management",
    "done",
    "2026-09-19T12:15:00+05:45",
    "\u201cCorporate grooming\u201d session where an uncle told us success is waking up early. Four years, 14 lakh, and this is the value add.",
    88,
    { 0: 55 },
  ),
  rant(
    "chautari-institute-of-management",
    "spent",
    "2026-09-11T09:05:00+05:45",
    "Attendance 80% or they take the exam card. I learned exactly nothing in 40% of those classes and everyone in the room knows it.",
    112,
    { 0: 77 },
  ),
  rant(
    "chautari-institute-of-management",
    "numb",
    "2026-09-02T15:40:00+05:45",
    "The \u201cplacement cell\u201d is a Google Sheet with 11 names on it. Eleven. There are 150 of us.",
    97,
    { 0: 61 },
  ),
  rant(
    "chautari-institute-of-management",
    "furious",
    "2026-08-24T10:30:00+05:45",
    "They charged Rs 5,000 for a \u201cleadership retreat\u201d. It was a bus ride to Nagarkot and momo. I want itemized receipts.",
    69,
  ),
  rant(
    "chautari-institute-of-management",
    "fine",
    "2026-08-10T17:25:00+05:45",
    "Not gonna lie, the alumni network actually picks up the phone. Two references, two interviews. That part is real.",
    44,
  ),

  // ---- siddhartha (tech, Butwal) ----
  rant(
    "siddhartha-institute-of-technology",
    "furious",
    "2026-09-26T20:10:00+05:45",
    "The brochure said \u201cuninterrupted backup power\u201d. The inverter lasts 11 minutes. I counted. I had a stopwatch, because I had nothing else to do in the dark.",
    134,
    { 0: 89 },
  ),
  rant(
    "siddhartha-institute-of-technology",
    "spent",
    "2026-09-17T08:50:00+05:45",
    "Every \u201cindustry visit\u201d is a two-hour bus ride to a software company where we stand in the lobby for photos.",
    58,
  ),
  rant(
    "siddhartha-institute-of-technology",
    "done",
    "2026-09-06T21:30:00+05:45",
    "Semester system means exams every 4 months, results every 8, and re-totaling fees forever. The cycle of life.",
    47,
  ),
  rant(
    "siddhartha-institute-of-technology",
    "numb",
    "2026-08-28T14:00:00+05:45",
    "My class has 26 students and one projector, which I respect more than I respect the Rs 1,50,000 fee.",
    52,
  ),
  rant(
    "siddhartha-institute-of-technology",
    "fine",
    "2026-08-16T12:45:00+05:45",
    "Small batch means the teachers actually know your name. Terrifying during viva, great during references.",
    39,
  ),

  // ---- suryadarshan (Pokhara) ----
  rant(
    "suryadarshan-college-pokhara",
    "furious",
    "2026-09-25T19:15:00+05:45",
    "\u201cGuaranteed hotel internships\u201d \u2014 guaranteed if your uncle knows the GM. The rest of us got a list of phone numbers and good luck.",
    91,
    { 0: 66 },
  ),
  rant(
    "suryadarshan-college-pokhara",
    "done",
    "2026-09-15T13:55:00+05:45",
    "They raised the activity fee again. The last activity was a banner. For the event they did not fund.",
    63,
  ),
  rant(
    "suryadarshan-college-pokhara",
    "spent",
    "2026-09-05T07:35:00+05:45",
    "Uniform fees, grooming fees, kitchen lab fees, \u201chospitality kit\u201d fees. The degree is a subscription box.",
    84,
    { 0: 49 },
  ),
  rant(
    "suryadarshan-college-pokhara",
    "numb",
    "2026-08-26T16:20:00+05:45",
    "The view from campus is genuinely beautiful. The view from my bank account is not.",
    108,
    { 0: 84 },
  ),
  rant(
    "suryadarshan-college-pokhara",
    "fine",
    "2026-08-12T11:30:00+05:45",
    "The lake is a 10 minute walk and hotel recruiters actually come here. The Pokhara tax is real but it is paying for something.",
    36,
  ),

  // ---- pashupati (engineering, Kathmandu) ----
  rant(
    "pashupati-college-of-engineering",
    "furious",
    "2026-09-29T10:05:00+05:45",
    "Results came 14 months after the exam. I prepared for my NEXT degree while waiting for the LAST one.",
    147,
    { 0: 98 },
  ),
  rant(
    "pashupati-college-of-engineering",
    "done",
    "2026-09-20T14:40:00+05:45",
    "The washroom on floor 3 has been \u201cunder maintenance\u201d since my senior year of school. I have theories about what is in there.",
    76,
    { 0: 44 },
  ),
  rant(
    "pashupati-college-of-engineering",
    "spent",
    "2026-09-10T09:15:00+05:45",
    "80% attendance enforced by a teacher whose own attendance is a state secret.",
    101,
    { 0: 68 },
  ),
  rant(
    "pashupati-college-of-engineering",
    "numb",
    "2026-08-31T11:50:00+05:45",
    "Retotaling fee Rs 2,000. Re-entry fee Rs 3,500. Seeing your name spelled wrong on the degree: priceless.",
    83,
    { 0: 57 },
  ),
  rant(
    "pashupati-college-of-engineering",
    "fine",
    "2026-08-18T15:10:00+05:45",
    "Teaching in the engineering block is actually solid. The civil department quietly carries this place.",
    42,
  ),

  // ---- makalu (health, Dharan) ----
  rant(
    "makalu-institute-of-health-sciences",
    "furious",
    "2026-09-24T18:55:00+05:45",
    "They promised \u201cclinical placements from semester five\u201d. We got observation duty. As in, we stand and observe. From the door.",
    89,
    { 0: 61 },
  ),
  rant(
    "makalu-institute-of-health-sciences",
    "spent",
    "2026-09-13T06:25:00+05:45",
    "Night shifts at the hospital plus morning classes at college. I have slept in a bus more than in my bed this month.",
    94,
    { 0: 63 },
  ),
  rant(
    "makalu-institute-of-health-sciences",
    "done",
    "2026-09-03T21:05:00+05:45",
    "Nursing students do the ward work, admin does the press releases about \u201chands-on learning\u201d.",
    71,
    { 0: 52 },
  ),
  rant(
    "makalu-institute-of-health-sciences",
    "numb",
    "2026-08-25T13:35:00+05:45",
    "The teachers are genuinely good. The system around them is held together with tape and good intentions.",
    66,
    { 0: 41 },
  ),
  rant(
    "makalu-institute-of-health-sciences",
    "fine",
    "2026-08-14T17:00:00+05:45",
    "Our teachers fight for us on placement days. Real ones. The institution just gets in their way.",
    38,
  ),

  // ---- triveni (budget, Birgunj) ----
  rant(
    "triveni-college-birgunj",
    "numb",
    "2026-09-23T12:30:00+05:45",
    "The brochure's computer lab photo is from the future. I have checked. Those monitors do not exist yet.",
    79,
    { 0: 58 },
  ),
  rant(
    "triveni-college-birgunj",
    "done",
    "2026-09-12T16:50:00+05:45",
    "Rs 95,000 total. You get what you pay for, and honestly at this price some of it is a gift.",
    48,
  ),
  rant(
    "triveni-college-birgunj",
    "spent",
    "2026-09-01T08:15:00+05:45",
    "One projector for the whole IT department. We rotate chairs so everyone gets one blurry lecture per week.",
    61,
    { 0: 37 },
  ),
  rant(
    "triveni-college-birgunj",
    "fine",
    "2026-08-20T14:25:00+05:45",
    "Cheap, teachers show up, no drama. In Birgunj this is a decent deal and I will defend it.",
    33,
  ),

  // ---- kandara (public, Surkhet) ----
  rant(
    "kandara-campus-surkhet",
    "furious",
    "2026-09-22T10:45:00+05:45",
    "Government campus, Rs 18,500 tuition. Then they invented \u201cinternal charges\u201d that cost more than the tuition. Be serious.",
    92,
    { 0: 64 },
  ),
  rant(
    "kandara-campus-surkhet",
    "numb",
    "2026-09-09T15:30:00+05:45",
    "The library has 4 copies of the main textbook for 120 students. The topper photocopied hers and became a local hero.",
    103,
    { 0: 71 },
  ),
  rant(
    "kandara-campus-surkhet",
    "done",
    "2026-08-29T18:10:00+05:45",
    "Wi-Fi was \u201ccoming soon\u201d in 2019. It is 2026 and we all bring hotspots like it is a picnic.",
    87,
    { 0: 60 },
  ),
  rant(
    "kandara-campus-surkhet",
    "spent",
    "2026-08-19T09:40:00+05:45",
    "Merit list admission is fair, I will give them that. Everything after admission is paperwork camping.",
    45,
  ),
  rant(
    "kandara-campus-surkhet",
    "fine",
    "2026-08-08T13:15:00+05:45",
    "Teachers here actually teach because they chose to, not because a brochure said so. Respect.",
    51,
    { 0: 30 },
  ),
];
