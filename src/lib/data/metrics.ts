import type { CollegeMetrics, MetricScore } from "./types";
import { DIMENSIONS } from "./dimensions";

// Demo seeding — each college is an "archetype" with explicit
// scores on the dimensions students actually argue about; the
// rest get a sane default. Trends are fabricated demo deltas.

type Archetype = Record<string, number>;

const DEFAULT_SCORE = 62;

const profiles: Record<string, Archetype> = {
  aarambh: {
    teacherAttendance: 74, teacherClarity: 78, teacherApproach: 81,
    assignmentFrequency: 66, assignmentFeedback: 72, classCancellations: 71,
    practicalLearning: 82, academicPressure: 64,
    labs: 88, wifi: 79, electricity: 70, backupPower: 66, acHeating: 58,
    classrooms: 68, library: 64, washrooms: 71, drinkingWater: 73,
    cafeteria: 71, sports: 58, parking: 24,
    adminResponsiveness: 52, timetable: 62, examCommunication: 60,
    resultDelays: 58, feeTransparency: 62, scholarshipSupport: 55,
    complaintHandling: 49, internships: 74, careerCounseling: 66,
    industryExposure: 70, placementAssistance: 61, networking: 72,
    alumniSupport: 67, clubs: 79, events: 78, socialEnvironment: 83,
    safety: 83, studentPolitics: 76, inclusivity: 74, peerCompetition: 68,
  },
  chautari: {
    teacherAttendance: 68, teacherClarity: 71, teacherApproach: 69,
    assignmentFrequency: 70, assignmentFeedback: 63, classCancellations: 56,
    practicalLearning: 64, academicPressure: 56,
    labs: 60, wifi: 66, electricity: 72, backupPower: 64, acHeating: 60,
    classrooms: 63, library: 70, washrooms: 58, drinkingWater: 66,
    cafeteria: 53, sports: 44, parking: 19,
    adminResponsiveness: 46, timetable: 55, examCommunication: 58,
    resultDelays: 62, feeTransparency: 52, scholarshipSupport: 48,
    complaintHandling: 43, internships: 72, careerCounseling: 69,
    industryExposure: 68, placementAssistance: 70, networking: 76,
    alumniSupport: 74, clubs: 71, events: 77, socialEnvironment: 82,
    safety: 80, studentPolitics: 63, inclusivity: 70, peerCompetition: 66,
  },
  siddhartha: {
    teacherAttendance: 75, teacherClarity: 73, teacherApproach: 72,
    assignmentFrequency: 64, assignmentFeedback: 68, classCancellations: 70,
    practicalLearning: 74, academicPressure: 62,
    labs: 76, wifi: 56, electricity: 63, backupPower: 48, acHeating: 55,
    classrooms: 66, library: 61, washrooms: 69, drinkingWater: 70,
    cafeteria: 62, sports: 54, parking: 71,
    adminResponsiveness: 61, timetable: 63, examCommunication: 61,
    resultDelays: 64, feeTransparency: 65, scholarshipSupport: 58,
    complaintHandling: 57, internships: 62, careerCounseling: 60,
    industryExposure: 61, placementAssistance: 57, networking: 63,
    alumniSupport: 59, clubs: 56, events: 61, socialEnvironment: 73,
    safety: 78, studentPolitics: 72, inclusivity: 71, peerCompetition: 62,
  },
  suryadarshan: {
    teacherAttendance: 66, teacherClarity: 69, teacherApproach: 70,
    assignmentFrequency: 68, assignmentFeedback: 64, classCancellations: 61,
    practicalLearning: 65, academicPressure: 57,
    labs: 58, wifi: 55, electricity: 74, backupPower: 68, acHeating: 62,
    classrooms: 64, library: 66, washrooms: 63, drinkingWater: 72,
    cafeteria: 73, sports: 67, parking: 42,
    adminResponsiveness: 63, timetable: 61, examCommunication: 66,
    resultDelays: 65, feeTransparency: 59, scholarshipSupport: 56,
    complaintHandling: 60, internships: 77, careerCounseling: 71,
    industryExposure: 69, placementAssistance: 71, networking: 75,
    alumniSupport: 70, clubs: 69, events: 74, socialEnvironment: 83,
    safety: 85, studentPolitics: 74, inclusivity: 73, peerCompetition: 63,
  },
  pashupati: {
    teacherAttendance: 77, teacherClarity: 76, teacherApproach: 68,
    assignmentFrequency: 67, assignmentFeedback: 65, classCancellations: 66,
    practicalLearning: 72, academicPressure: 49,
    labs: 71, wifi: 57, electricity: 68, backupPower: 60, acHeating: 52,
    classrooms: 61, library: 59, washrooms: 36, drinkingWater: 55,
    cafeteria: 58, sports: 47, parking: 49,
    adminResponsiveness: 50, timetable: 57, examCommunication: 54,
    resultDelays: 41, feeTransparency: 56, scholarshipSupport: 51,
    complaintHandling: 46, internships: 63, careerCounseling: 58,
    industryExposure: 64, placementAssistance: 60, networking: 66,
    alumniSupport: 65, clubs: 55, events: 60, socialEnvironment: 67,
    safety: 79, studentPolitics: 60, inclusivity: 69, peerCompetition: 60,
  },
  makalu: {
    teacherAttendance: 79, teacherClarity: 77, teacherApproach: 74,
    assignmentFrequency: 65, assignmentFeedback: 70, classCancellations: 75,
    practicalLearning: 72, academicPressure: 61,
    labs: 63, wifi: 45, electricity: 71, backupPower: 65, acHeating: 54,
    classrooms: 62, library: 64, washrooms: 72, drinkingWater: 76,
    cafeteria: 57, sports: 39, parking: 55,
    adminResponsiveness: 68, timetable: 66, examCommunication: 67,
    resultDelays: 63, feeTransparency: 61, scholarshipSupport: 64,
    complaintHandling: 65, internships: 64, careerCounseling: 67,
    industryExposure: 60, placementAssistance: 62, networking: 68,
    alumniSupport: 70, clubs: 52, events: 58, socialEnvironment: 66,
    safety: 81, studentPolitics: 78, inclusivity: 76, peerCompetition: 58,
  },
  triveni: {
    teacherAttendance: 61, teacherClarity: 63, teacherApproach: 62,
    assignmentFrequency: 60, assignmentFeedback: 57, classCancellations: 64,
    practicalLearning: 59, academicPressure: 67,
    labs: 58, wifi: 47, electricity: 66, backupPower: 53, acHeating: 49,
    classrooms: 57, library: 55, washrooms: 60, drinkingWater: 63,
    cafeteria: 47, sports: 52, parking: 66,
    adminResponsiveness: 61, timetable: 60, examCommunication: 59,
    resultDelays: 64, feeTransparency: 72, scholarshipSupport: 62,
    complaintHandling: 58, internships: 47, careerCounseling: 52,
    industryExposure: 49, placementAssistance: 51, networking: 55,
    alumniSupport: 53, clubs: 43, events: 51, socialEnvironment: 71,
    safety: 74, studentPolitics: 70, inclusivity: 69, peerCompetition: 60,
  },
  kandara: {
    teacherAttendance: 67, teacherClarity: 71, teacherApproach: 73,
    assignmentFrequency: 62, assignmentFeedback: 60, classCancellations: 68,
    practicalLearning: 56, academicPressure: 73,
    labs: 30, wifi: 21, electricity: 52, backupPower: 33, acHeating: 44,
    classrooms: 45, library: 61, washrooms: 47, drinkingWater: 66,
    cafeteria: 40, sports: 57, parking: 62,
    adminResponsiveness: 55, timetable: 58, examCommunication: 52,
    resultDelays: 45, feeTransparency: 88, scholarshipSupport: 79,
    complaintHandling: 51, internships: 44, careerCounseling: 50,
    industryExposure: 46, placementAssistance: 48, networking: 54,
    alumniSupport: 60, clubs: 44, events: 49, socialEnvironment: 63,
    safety: 78, studentPolitics: 39, inclusivity: 68, peerCompetition: 69,
  },
};

const baseCount: Record<string, number> = {
  aarambh: 56, chautari: 64, siddhartha: 26, suryadarshan: 34,
  pashupati: 48, makalu: 22, triveni: 14, kandara: 18,
};

// deterministic pseudo-random for demo counts/trends
function seedRand(n: number) {
  const x = Math.sin(n) * 10000;
  return x - Math.floor(x);
}

export function buildMetrics(collegeId: string): CollegeMetrics {
  const arch = profiles[collegeId] ?? {};
  const base = baseCount[collegeId] ?? 20;
  const scores: MetricScore[] = DIMENSIONS.map((d, i) => {
    const explicit = arch[d.id];
    const score =
      explicit !== undefined
        ? explicit
        : Math.round(DEFAULT_SCORE + (seedRand(i * 7 + collegeId.length) - 0.5) * 14);
    return {
      dimensionId: d.id,
      score,
      count: Math.round(base * (0.45 + seedRand(i + 3) * 0.55)),
      trend: Math.round((seedRand(i + collegeId.length * 2) - 0.48) * 12),
    };
  });
  return {
    collegeId,
    scores,
    responseBase: Math.round(base * 3.1),
    updated: "2026-09-14",
  };
}

export const METRICS: Record<string, CollegeMetrics> = Object.fromEntries(
  Object.keys(profiles).map((id) => [id, buildMetrics(id)]),
);

/**
 * Metrics exist ONLY where a hand-set archetype exists. Inventing scores for
 * unknown ids (via buildMetrics) would render fabricated "pulse" numbers as
 * data for any college outside the seed — the opposite of this product's one
 * rule. Unknown ids get null, and the UI renders "no record".
 */
export const metricsFor = (collegeId: string): CollegeMetrics | null =>
  METRICS[collegeId] ?? null;