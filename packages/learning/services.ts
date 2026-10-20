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
    journeys.find(
      (j) =>
        j.id ===
        (lessons.find((l) => l.id === resumeLesson(state)?.lessonId)?.journey ??
          profile.primaryJourney),
    ) ?? journeys[0];
  return {
    journey,
    nextLesson:
      lessons.find((l) => l.id === resumeLesson(state)?.lessonId) ??
      lessons.find(
        (l) => l.journey === journey.id && !state.completedLessons[l.id],
      ) ??
      null,
    due: state.reviewQueue.filter((q) => new Date(q.due) <= now),
  };
}
export function buildProfile(
  answers: Record<string, string[]>,
): PersonalLearningProfile {
  const primaryJourney = recommendJourney(answers.interests ?? []);
  return {
    version: 2,
    learnerStage: "adult",
    contentDepth:
      answers.contentDepth?.[0] === "Deeper" ? "deeper" : "foundation",
    newToTerminology:
      answers.newToTerminology?.[0] !== "Familiar with the terms",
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
  if (state.completedLessons[lesson.id]) return state;
  const next = completeLesson(state, lesson.id, lesson.journey, lesson.term.id);
  const due = next.reviewQueue.find((q) => q.conceptId === lesson.term.id)!.due;
  return {
    ...next,
    reviewQueue: [
      ...next.reviewQueue,
      ...lesson.conceptIds
        .filter((id) => !next.reviewQueue.some((q) => q.conceptId === id))
        .map((conceptId) => ({ conceptId, due, interval: 1 })),
    ],
  };
}
export function review(
  state: LearningState,
  conceptId: string,
  confidence: "revisit" | "mostly" | "comfortable",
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

export function journeyStages(journey: Journey, state: LearningState) {
  const stageTitles: Record<string, string[]> = {
    foundations: [
      "Belief and belonging",
      "Oneness and intention",
      "Excellence in practice",
    ],
    hadith: [
      "Reports and prophetic practice",
      "Chains and texts",
      "Understanding reliability",
    ],
    schools: [
      "Schools and interpretation",
      "Reasoning and analogy",
      "Agreement and its scope",
    ],
    character: [
      "Sincerity and patience",
      "Reliance and remembrance",
      "Reflecting on action",
    ],
  };
  const titles = stageTitles[journey.id] ?? ["Begin", "Connect", "Review"];
  return [[0, 1], [2, 3], [4]].map((indexes, index) => {
    const rows = lessons.filter(
      (l) => l.journey === journey.id && indexes.includes(l.index),
    );
    const done = rows.filter((l) => state.completedLessons[l.id]).length;
    return {
      id: `${journey.id}-${index}`,
      title: titles[index],
      lessons: rows,
      done,
      total: rows.length,
      complete: done === rows.length,
    };
  });
}
export function learningReason(
  profile: PersonalLearningProfile,
  state: LearningState,
) {
  const j =
    journeys.find(
      (j) =>
        j.id ===
        (lessons.find((l) => l.id === resumeLesson(state)?.lessonId)?.journey ??
          profile.primaryJourney),
    ) ?? journeys[0];
  if ((state.journeyProgress[j.id] ?? 0) > 0)
    return `Continuing your ${j.subject} Journey`;
  return profile.interests.includes(j.subject)
    ? `Because you chose ${j.subject}`
    : "A foundations-first starting point; you can choose another Journey.";
}
export function memoryConcepts(state: LearningState) {
  return [...new Set(state.reviewQueue.map((q) => q.conceptId))];
}
export const confidenceLabels = {
  revisit: "Needs another look",
  mostly: "Mostly there",
  comfortable: "Comfortable",
} as const;
export type Confidence = keyof typeof confidenceLabels;

export function resumeLesson(state: LearningState) {
  const active = state.activeLesson;
  return active && !state.completedLessons[active.lessonId] ? active : null;
}
export function discovery(
  profile: PersonalLearningProfile,
  state: LearningState,
) {
  const preferred = lessons.filter((l) => l.journey === profile.primaryJourney);
  return (
    lessons.find((l) =>
      l.conceptIds.some((id) => state.weakConcepts.includes(id)),
    ) ??
    lessons.find((l) => state.savedItems.includes(l.id)) ??
    preferred.find((l) => !state.completedLessons[l.id]) ??
    preferred[0] ??
    lessons[0]
  );
}
