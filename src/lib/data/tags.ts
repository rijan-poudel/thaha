import type { SentimentTag } from "./types";

// DEMO DATA — fabricated for fictional institutions.

export const TAGS: SentimentTag[] = [
  // aarambh
  { id: "aarambh-goodlabs", label: "#goodlabs", collegeId: "aarambh", count: 48, split: { good: 41, mixed: 5, bad: 2 }, trend: 6, quote: "Labs are the whole story here — they work.", quoteAttribution: "bishesh_31 · Y3 CSIT" },
  { id: "aarambh-wifi", label: "#wifiworks", collegeId: "aarambh", count: 31, split: { good: 26, mixed: 4, bad: 1 }, trend: 9, quote: "Wi-Fi actually got faster this year.", quoteAttribution: "bishesh_31 · Y3 CSIT" },
  { id: "aarambh-coderculture", label: "#coderculture", collegeId: "aarambh", count: 40, split: { good: 38, mixed: 2, bad: 0 }, trend: 4, quote: "Seniors treat the lab like home — the culture does the teaching.", quoteAttribution: "suchitra_ps · Y1 CSIT" },
  { id: "aarambh-parking", label: "#noparking", collegeId: "aarambh", count: 27, split: { good: 0, mixed: 3, bad: 24 }, trend: 2, quote: "Parking is still a disaster by 8 AM.", quoteAttribution: "bishesh_31 · Y3 CSIT" },
  { id: "aarambh-admin", label: "#adminissues", collegeId: "aarambh", count: 22, split: { good: 2, mixed: 7, bad: 13 }, trend: 1, quote: "Admin is slow but not hostile.", quoteAttribution: "bishesh_31 · Y3 CSIT" },
  { id: "aarambh-earnymorning", label: "#7amslife", collegeId: "aarambh", count: 18, split: { good: 6, mixed: 9, bad: 3 }, trend: 0, quote: "Classes run 7 AM sharp, which is a lifestyle choice.", quoteAttribution: "suchitra_ps · Y1 CSIT" },

  // chautari
  { id: "chautari-expensive", label: "#expensive", collegeId: "chautari", count: 44, split: { good: 3, mixed: 12, bad: 29 }, trend: 8, quote: "The fee increases every single year without ceremony.", quoteAttribution: "milan_grg · Y3 BBA" },
  { id: "chautari-networking", label: "#goodnetwork", collegeId: "chautari", count: 39, split: { good: 34, mixed: 4, bad: 1 }, trend: 5, quote: "The networking here is the product.", quoteAttribution: "milan_grg · Y3 BBA" },
  { id: "chautari-cancellations", label: "#classcancellations", collegeId: "chautari", count: 26, split: { good: 1, mixed: 8, bad: 17 }, trend: 11, quote: "Classes get cancelled more than you'd like, rescheduled to Saturdays.", quoteAttribution: "sweekchha.s · Y2 BBA" },
  { id: "chautari-fees", label: "#feequestionable", collegeId: "chautari", count: 21, split: { good: 0, mixed: 5, bad: 16 }, trend: 7, quote: "Keep your own record of every fee you pay.", quoteAttribution: "sweekchha.s · Y2 BBA" },
  { id: "chautari-events", label: "#eventculture", collegeId: "chautari", count: 24, split: { good: 21, mixed: 2, bad: 1 }, trend: 3, quote: "Event culture is strong, seniors pull you into things.", quoteAttribution: "milan_grg · Y3 BBA" },
  { id: "chautari-placement", label: "#internships", collegeId: "chautari", count: 17, split: { good: 12, mixed: 4, bad: 1 }, trend: 2, quote: "Internship leads genuinely flow.", quoteAttribution: "milan_grg · Y3 BBA" },

  // siddhartha
  { id: "sid-goodlabs", label: "#goodlabs", collegeId: "siddhartha", count: 19, split: { good: 16, mixed: 2, bad: 1 }, trend: 4, quote: "Butwal's best coding labs, honestly.", quoteAttribution: "aayush_lm · Y3 BE Computer" },
  { id: "sid-power", label: "#powerissues", collegeId: "siddhartha", count: 15, split: { good: 0, mixed: 4, bad: 11 }, trend: 0, quote: "Backup power is still 'usually' enough, which is not the same as enough.", quoteAttribution: "aayush_lm · Y3 BE Computer" },
  { id: "sid-valueteaching", label: "#goodteaching", collegeId: "siddhartha", count: 21, split: { good: 18, mixed: 2, bad: 1 }, trend: 3, quote: "Teaching is above average and teachers know your name.", quoteAttribution: "aayush_lm · Y3 BE Computer" },
  { id: "sid-value", label: "#goodvalue", collegeId: "siddhartha", count: 16, split: { good: 14, mixed: 2, bad: 0 }, trend: 2, quote: "Good value for the fee.", quoteAttribution: "pratik_btl · Y2 BCA" },

  // suryadarshan
  { id: "sury-internships", label: "#internships", collegeId: "suryadarshan", count: 30, split: { good: 25, mixed: 4, bad: 1 }, trend: 9, quote: "The internship pipeline is the strongest thing about it.", quoteAttribution: "anusha.y · Y3 BBA" },
  { id: "sury-social", label: "#goodvibes", collegeId: "suryadarshan", count: 25, split: { good: 23, mixed: 2, bad: 0 }, trend: 4, quote: "Campus is genuinely nice, people are warm.", quoteAttribution: "anusha.y · Y3 BBA" },
  { id: "sury-wifi", label: "#wifinope", collegeId: "suryadarshan", count: 19, split: { good: 1, mixed: 6, bad: 12 }, trend: -2, quote: "The Wi-Fi lies about itself on a weekly basis.", quoteAttribution: "anusha.y · Y3 BBA" },
  { id: "sury-hospitality", label: "#kitchenlab", collegeId: "suryadarshan", count: 14, split: { good: 12, mixed: 2, bad: 0 }, trend: 5, quote: "BHM here is all about the kitchen lab and the hotel tie-ups.", quoteAttribution: "jenish_khr · Y2 BHM" },

  // pashupati
  { id: "pash-teaching", label: "#goodteaching", collegeId: "pashupati", count: 36, split: { good: 31, mixed: 4, bad: 1 }, trend: 1, quote: "The core faculty are good — teaching is respected for a reason.", quoteAttribution: "bibek_sth · Y3 BE Computer" },
  { id: "pash-resultdelays", label: "#resultdelays", collegeId: "pashupati", count: 29, split: { good: 0, mixed: 5, bad: 24 }, trend: 4, quote: "Result delays are a feature, not an accident here.", quoteAttribution: "bibek_sth · Y3 BE Computer" },
  { id: "pash-washrooms", label: "#washroomproblems", collegeId: "pashupati", count: 26, split: { good: 0, mixed: 2, bad: 24 }, trend: -6, quote: "The washrooms are a semester-long complaint.", quoteAttribution: "bibek_sth · Y3 BE Computer" },
  { id: "pash-admin", label: "#adminissues", collegeId: "pashupati", count: 24, split: { good: 1, mixed: 6, bad: 17 }, trend: 3, quote: "The admin runs on its own schedule.", quoteAttribution: "bibek_sth · Y3 BE Computer" },
  { id: "pash-pressure", label: "#harddegree", collegeId: "pashupati", count: 20, split: { good: 13, mixed: 5, bad: 2 }, trend: 0, quote: "Pashupati's teaching grinds you into a proper engineer.", quoteAttribution: "rohan_dwj · Alum" },

  // makalu
  { id: "mak-rigor", label: "#rigorous", collegeId: "makalu", count: 23, split: { good: 20, mixed: 3, bad: 0 }, trend: 2, quote: "Makalu's rigor is real — my first ward felt familiar.", quoteAttribution: "prapti_s · Alum Nursing" },
  { id: "mak-placements", label: "#clinicalpledges", collegeId: "makalu", count: 17, split: { good: 7, mixed: 6, bad: 4 }, trend: 0, quote: "Recruitment over-promises ward time.", quoteAttribution: "sneha_rk · Y3 Nursing" },
  { id: "mak-kindstaff", label: "#kindstaff", collegeId: "makalu", count: 15, split: { good: 14, mixed: 1, bad: 0 }, trend: 1, quote: "The staff respect you like future professionals.", quoteAttribution: "sneha_rk · Y3 Nursing" },
  { id: "mak-internet", label: "#internetmeh", collegeId: "makalu", count: 12, split: { good: 0, mixed: 7, bad: 5 }, trend: -1, quote: "Internet on campus remains 'manageable'.", quoteAttribution: "kiran.bki · Y3 BPH" },

  // triveni
  { id: "triv-cheap", label: "#cheapauth",
    collegeId: "triveni", count: 14, split: { good: 13, mixed: 1, bad: 0 }, trend: 3, quote: "You can't argue with the price.", quoteAttribution: "ashish_tj · Y2 BIT" },
  { id: "triv-customercated", label: "#almostthere", collegeId: "triveni", count: 13, split: { good: 3, mixed: 8, bad: 2 }, trend: 1, quote: "Facilities are 'almost there' — hence the four stars.", quoteAttribution: "ashish_tj · Y2 BIT" },
  { id: "triv-softwareslags", label: "#oldsoftware", collegeId: "triveni", count: 10, split: { good: 0, mixed: 5, bad: 5 }, trend: 0, quote: "The software is a generation behind the tutorials.", quoteAttribution: "ashish_tj · Y2 BIT" },

  // kandara
  { id: "kan-value", label: "#bestvalue", collegeId: "kandara", count: 28, split: { good: 27, mixed: 1, bad: 0 }, trend: 2, quote: "Best value in western education, full stop.", quoteAttribution: "bimal_pb · Y3 BBS" },
  { id: "kan-wifi", label: "#wifinope", collegeId: "kandara", count: 19, split: { good: 0, mixed: 3, bad: 16 }, trend: 0, quote: "Wi-Fi is pretend.", quoteAttribution: "bimal_pb · Y3 BBS" },
  { id: "kan-politics", label: "#politics", collegeId: "kandara", count: 16, split: { good: 1, mixed: 5, bad: 10 }, trend: -1, quote: "The politics on campus occasionally asks for your attention. Avoid the bait.", quoteAttribution: "bimal_pb · Y3 BBS" },
  { id: "kan-teaching", label: "#goodteaching", collegeId: "kandara", count: 18, split: { good: 16, mixed: 2, bad: 0 }, trend: 3, quote: "Teachers are committed, classes run.", quoteAttribution: "bimal_pb · Y3 BBS" },
];

export const tagsFor = (collegeId: string) =>
  TAGS.filter((t) => t.collegeId === collegeId);