import { journeys, lessons, recommendJourney } from "./curriculum";
import {
  completeLesson,
  reviewConcept,
  type LearningState,
  type PersonalLearningProfile,
} from "./model";
export function today(
  profile: PersonalLearningProfile,
  state: LearningState,
  now = new Date(),
) {
  const journey =
    journeys.find((j) => j.id === profile.primaryJourney) ?? journeys[0];
  return {
    journey,
    nextLesson:
      lessons.find(
        (l) => l.journey === journey.id && !state.completedLessons[l.id],
      ) ?? null,
    due: state.reviewQueue.filter((q) => new Date(q.due) <= now),
  };
}
export function buildProfile(
  answers: Record<string, string[]>,
): PersonalLearningProfile {
  const primaryJourney = recommendJourney(answers.interests ?? []);
  return {
    version: 1,
    relationshipToIslam:
      answers.relationshipToIslam?.[0] ?? "Prefer not to say",
    ageRange: answers.ageRange?.[0] ?? "Prefer not to say",
    knowledgeLevel: answers.knowledgeLevel?.[0] ?? "Starting out",
    goals: answers.goals ?? [],
    interests: answers.interests ?? [],
    dailyMinutes: parseInt(answers.dailyMinutes?.[0] ?? "5"),
    learningStyles: answers.learningStyles ?? [],
    optionalRegions: answers.optionalRegions ?? [],
    primaryJourney,
    activeJourneys: [primaryJourney],
  };
}
export function finishLesson(state: LearningState, lessonId: string) {
  const lesson = lessons.find((l) => l.id === lessonId);
  if (!lesson) throw new Error("Unknown lesson");
  return completeLesson(state, lesson.id, lesson.journey, lesson.term.id);
}
export function review(
  state: LearningState,
  conceptId: string,
  confidence: "revisit" | "comfortable",
) {
  if (!state.reviewQueue.some((q) => q.conceptId === conceptId))
    throw new Error("Concept is not in your review queue");
  return reviewConcept(state, conceptId, confidence);
}
export function milestones(state: LearningState) {
  return {
    firstLesson: Object.keys(state.completedLessons).length > 0,
    sevenLearningDays: state.learningDays.length >= 7,
    completedJourneys: journeys
      .filter((j) =>
        j.terms.every((id) => state.completedLessons[`${j.id}-${id}`]),
      )
      .map((j) => j.id),
  };
}
export type Lesson = (typeof lessons)[number];
export type Journey = (typeof journeys)[number];
export interface LearningRepository {
  load(): Promise<{
    profile: PersonalLearningProfile | null;
    state: LearningState;
  }>;
  save(
    profile: PersonalLearningProfile | null,
    state: LearningState,
  ): Promise<void>;
}
