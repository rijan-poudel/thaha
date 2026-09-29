import type { University } from "./types";

// Factual overview level only. This is demo data — verify against
// official sources before production use.
export const UNIVERSITIES: University[] = [
  {
    id: "tu",
    slug: "tribhuvan-university",
    name: "Tribhuvan University",
    shortName: "TU",
    type: "public",
    established: 1959,
    city: "Kathmandu",
    website: "https://tu.edu.np",
    description:
      "Nepal's oldest and largest university. Most colleges in the country affiliate under TU, so 'a TU degree' spans wildly different experiences depending on the campus you pick.",
    programCount: 120,
    campusCount: 60,
    totalStudents: "400,000+",
  },
  {
    id: "ku",
    slug: "kathmandu-university",
    name: "Kathmandu University",
    shortName: "KU",
    type: "deemed",
    established: 1991,
    city: "Dhulikhel",
    website: "https://ku.edu.np",
    description:
      "Nepal's largest private university. Runs constituent schools at Dhulikhel and a handful of affiliated colleges. Generally considered more expensive and more structured than the TU route.",
    programCount: 40,
    campusCount: 12,
    totalStudents: "17,000+",
  },
  {
    id: "pu",
    slug: "pokhara-university",
    name: "Pokhara University",
    shortName: "PU",
    type: "deemed",
    established: 1996,
    city: "Pokhara",
    website: "https://pu.edu.np",
    description:
      "Public university in Pokhara with a growing network of affiliated private colleges concentrated in Kathmandu. Popular for BBA and other management degrees.",
    programCount: 60,
    campusCount: 55,
    totalStudents: "60,000+",
  },
  {
    id: "purbanchal",
    slug: "purbanchal-university",
    name: "Purbanchal University",
    shortName: "Purbanchal",
    type: "public",
    established: 1993,
    city: "Biratnagar",
    website: "https://purbanchaluniversity.edu.np",
    description:
      "State university of Province 1 with affiliated colleges across eastern Nepal. A budget-friendly alternative for engineering and management outside the TU monopoly.",
    programCount: 30,
    campusCount: 40,
    totalStudents: "40,000+",
  },
  {
    id: "midwest",
    slug: "mid-west-university",
    name: "Mid-Western University",
    shortName: "Mid-West",
    type: "public",
    established: 2010,
    city: "Birendranagar, Surkhet",
    website: "https://mwu.edu.np",
    description:
      "One of Nepal's newer state universities, anchoring higher education in the Karnali region. Smaller affiliates, much lower fees, fewer frills.",
    programCount: 25,
    campusCount: 18,
    totalStudents: "12,000+",
  },
];