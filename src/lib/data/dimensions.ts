import type { Dimension, MetricGroup, MetricGroupMeta } from "./types";

// ============================================================
// Review dimensions — the single structured question set.
// Mirrors the `review_dimensions` table in production.
// ============================================================

export const METRIC_GROUPS: MetricGroupMeta[] = [
  {
    id: "teaching",
    label: "Teaching",
    blurb: "Teachers, assignments, cancellations, pressure",
    order: 1,
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    blurb: "Labs, Wi-Fi, power, washrooms, library",
    order: 2,
  },
  {
    id: "administration",
    label: "Administration",
    blurb: "Responsiveness, fees, results, complaints",
    order: 3,
  },
  {
    id: "career",
    label: "Career",
    blurb: "Internships, counselling, placements",
    order: 4,
  },
  {
    id: "campus",
    label: "Campus life",
    blurb: "Clubs, politics, safety, pressure",
    order: 5,
  },
];

export const DIMENSIONS: Dimension[] = [
  // teaching
  { id: "teacherAttendance", label: "Teacher attendance", short: "T.Attend", group: "teaching", phrasing: "Teachers attend class consistently" },
  { id: "teacherClarity", label: "Clear teaching", short: "Clarity", group: "teaching", phrasing: "Teachers explain concepts clearly" },
  { id: "teacherApproach", label: "Approachable teachers", short: "Approach", group: "teaching", phrasing: "Teachers are approachable outside class" },
  { id: "assignmentFrequency", label: "Assignment workload", short: "Assignments", group: "teaching", phrasing: "Assignments are frequent enough" },
  { id: "assignmentFeedback", label: "Assignment feedback", short: "Feedback", group: "teaching", phrasing: "Submitted work receives useful feedback" },
  { id: "classCancellations", label: "Class cancellations", short: "Cancellations", group: "teaching", phrasing: "Classes are not cancelled often" },
  { id: "practicalLearning", label: "Practical learning", short: "Practical", group: "teaching", phrasing: "Learning is hands-on, not just theory" },
  { id: "academicPressure", label: "Academic pressure", short: "Pressure", group: "teaching", phrasing: "The workload is manageable" },

  // infrastructure
  { id: "labs", label: "Labs", short: "Labs", group: "infrastructure", phrasing: "Lab equipment works and is available" },
  { id: "wifi", label: "Wi-Fi / internet", short: "Wi-Fi", group: "infrastructure", phrasing: "Internet is fast and reliable on campus" },
  { id: "electricity", label: "Electricity", short: "Power", group: "infrastructure", phrasing: "Power supply is dependable" },
  { id: "backupPower", label: "Backup power", short: "Backup", group: "infrastructure", phrasing: "Backup power kicks in during outages" },
  { id: "acHeating", label: "AC / heating", short: "AC", group: "infrastructure", phrasing: "Rooms are comfortable in all seasons" },
  { id: "classrooms", label: "Classrooms", short: "Rooms", group: "infrastructure", phrasing: "Classrooms are comfortable and equipped" },
  { id: "library", label: "Library", short: "Library", group: "infrastructure", phrasing: "The library has what you need" },
  { id: "washrooms", label: "Washrooms", short: "Washrooms", group: "infrastructure", phrasing: "Washrooms are clean and usable" },
  { id: "drinkingWater", label: "Drinking water", short: "Water", group: "infrastructure", phrasing: "Drinking water is reliable" },
  { id: "cafeteria", label: "Cafeteria / canteen", short: "Canteen", group: "infrastructure", phrasing: "The canteen is decent value" },
  { id: "sports", label: "Sports", short: "Sports", group: "infrastructure", phrasing: "There is space for sports" },
  { id: "parking", label: "Parking", short: "Parking", group: "infrastructure", phrasing: "Parking is manageable" },

  // administration
  { id: "adminResponsiveness", label: "Admin responsiveness", short: "Admin", group: "administration", phrasing: "The office responds when you need them" },
  { id: "timetable", label: "Timetable organisation", short: "Timetable", group: "administration", phrasing: "Timetables are clear and stable" },
  { id: "examCommunication", label: "Exam communication", short: "Exams", group: "administration", phrasing: "Exam dates and forms are communicated clearly" },
  { id: "resultDelays", label: "Result turnaround", short: "Results", group: "administration", phrasing: "Results come out without long delays" },
  { id: "feeTransparency", label: "Fee transparency", short: "Fees", group: "administration", phrasing: "Fees are clear with no surprises" },
  { id: "scholarshipSupport", label: "Scholarship support", short: "Scholarships", group: "administration", phrasing: "Scholarships are handled fairly" },
  { id: "complaintHandling", label: "Complaint handling", short: "Complaints", group: "administration", phrasing: "Complaints actually get addressed" },

  // career
  { id: "internships", label: "Internships", short: "Interns", group: "career", phrasing: "Students actually get internships" },
  { id: "careerCounseling", label: "Career counselling", short: "Career", group: "career", phrasing: "Counselling is useful and available" },
  { id: "industryExposure", label: "Industry exposure", short: "Industry", group: "career", phrasing: "College connects you with industry" },
  { id: "placementAssistance", label: "Placement assistance", short: "Placement", group: "career", phrasing: "The college helps with placements" },
  { id: "networking", label: "Networking", short: "Network", group: "career", phrasing: "You meet people who matter" },
  { id: "alumniSupport", label: "Alumni support", short: "Alumni", group: "career", phrasing: "Alumni stay reachable and helpful" },

  // campus life
  { id: "clubs", label: "Clubs", short: "Clubs", group: "campus", phrasing: "Clubs are active and welcoming" },
  { id: "events", label: "Events", short: "Events", group: "campus", phrasing: "There are events worth attending" },
  { id: "socialEnvironment", label: "Social environment", short: "Social", group: "campus", phrasing: "It is easy to make friends" },
  { id: "safety", label: "Safety", short: "Safety", group: "campus", phrasing: "Campus feels safe" },
  { id: "studentPolitics", label: "Student politics", short: "Politics", group: "campus", phrasing: "Student politics do not disrupt studies" },
  { id: "inclusivity", label: "Inclusivity", short: "Inclusion", group: "campus", phrasing: "Everyone is treated fairly" },
  { id: "peerCompetition", label: "Peer competition", short: "Competition", group: "campus", phrasing: "Competition is healthy, not toxic" },
];

export const dimension = (id: string) => DIMENSIONS.find((d) => d.id === id);

export const groupOf = (id: string) => dimension(id)?.group ?? "teaching";

export const groupLabel = (g: string) =>
  METRIC_GROUPS.find((m) => m.id === g)?.label ?? g;

/** headline pulse categories (the 8 used on profile pages) */
export const PULSE_HEADLINES: { id: string; label: string; from: MetricGroup[] }[] = [
  { id: "teaching", label: "Teaching", from: ["teaching"] },
  { id: "labs", label: "Labs & equipment", from: ["infrastructure"] },
  { id: "internet", label: "Internet & power", from: ["infrastructure"] },
  { id: "admin", label: "Administration", from: ["administration"] },
  { id: "facilities", label: "Facilities", from: ["infrastructure"] },
  { id: "career", label: "Career support", from: ["career"] },
  { id: "campusLife", label: "Student life", from: ["campus"] },
  { id: "value", label: "Value", from: ["administration", "career"] },
];

export const DIMENSIONS_BY_GROUP = (g: MetricGroup) =>
  DIMENSIONS.filter((d) => d.group === g);