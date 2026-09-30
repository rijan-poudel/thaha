import type { College } from "./types";

// DEMO WALL — institutions here are FICTIONAL but plausibly shaped.
// Every rant about them is fiction too. Real deployments replace these
// via the import pipelines. Never treat demo values as verified facts.

export const COLLEGES: College[] = [
  {
    id: "aarambh",
    slug: "aarambh-college-of-computing",
    name: "Aarambh College of Computing",
    shortName: "Aarambh",
    university: "TU",
    city: "Lalitpur",
    area: "Sanepa",
    established: 2011,
    kind: ["computing", "science"],
    blurb:
      "A computing-focused college in Sanepa known mostly for CSIT culture. Students say the coding crowd is genuine and the labs are alive — but the parking situation is a running joke.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "chautari",
    slug: "chautari-institute-of-management",
    name: "Chautari Institute of Management",
    shortName: "Chautari",
    university: "PU",
    city: "Kathmandu",
    area: "Putalisadak",
    established: 2009,
    kind: ["management", "business"],
    blurb:
      "A management college in Putalisadak running PU's BBA and an MBA. The fee keeps climbing every year and students argue constantly about whether the brand is worth it.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "siddhartha",
    slug: "siddhartha-institute-of-technology",
    name: "Siddhartha Institute of Technology",
    shortName: "Siddhartha",
    university: "TU",
    city: "Butwal",
    area: "Milichowk",
    established: 2014,
    kind: ["computing", "engineering"],
    blurb:
      "A newer computing and engineering college in Butwal competing hard for the city's students. Scores respectably on teaching but students say load-shedding trust in the backup is optimistic.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "suryadarshan",
    slug: "suryadarshan-college-pokhara",
    name: "Suryadarshan College",
    shortName: "Suryadarshan",
    university: "PU",
    city: "Pokhara",
    area: "Pardarshi",
    established: 2008,
    kind: ["management", "hospitality"],
    blurb:
      "Pokhara's BBA-and-BHM middle option. Students praise the campus view and the internship pipeline, and complain about hostel-adjacent parking and semester fee bumps.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "pashupati",
    slug: "pashupati-college-of-engineering",
    name: "Pashupati College of Engineering",
    shortName: "Pashupati",
    university: "TU",
    city: "Kathmandu",
    area: "Chabahil",
    established: 2005,
    kind: ["engineering"],
    blurb:
      "An established engineering college. Its teaching reputation holds up; its washrooms and result delays reliably show up in the complaint column.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "makalu",
    slug: "makalu-institute-of-health-sciences",
    name: "Makalu Institute of Health Sciences",
    shortName: "Makalu",
    university: "PU (Purbanchal)",
    city: "Dharan",
    area: "Budha Subba",
    established: 2012,
    kind: ["health", "nursing"],
    blurb:
      "Eastern Nepal's bet on healthcare education. Teaching staff get consistent respect; students keep asking whether ward placements were actually what recruitment promised.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "triveni",
    slug: "triveni-college-birgunj",
    name: "Triveni College",
    shortName: "Triveni",
    university: "PU (Purbanchal)",
    city: "Birgunj",
    area: "Ghanghaghat",
    established: 2016,
    kind: ["management", "computing"],
    blurb:
      "A newer budget college straddling management and IT. The fee is genuinely low and students say it; they also say facilities arrive one renovation behind the brochure.",
    note: "Demo institution. Every scream about it is fiction.",
  },
  {
    id: "kandara",
    slug: "kandara-campus-surkhet",
    name: "Kandara Campus",
    shortName: "Kandara",
    university: "MWU",
    city: "Surkhet",
    area: "Birendranagar",
    established: 2003,
    kind: ["management", "humanities"],
    blurb:
      "A public constituent campus in Surkhet. Dirt-cheap fees, real teaching, zero frills — and students want the frills anyway, at least occasionally.",
    note: "Demo institution. Every scream about it is fiction.",
  },
];

export function getCollege(slug: string): College | undefined {
  return COLLEGES.find((c) => c.slug === slug);
}
