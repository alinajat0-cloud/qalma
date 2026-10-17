import { z } from "zod";
export const profileSchema = z.object({
  version: z.literal(1),
  relationshipToIslam: z.string(),
  ageRange: z.string(),
  knowledgeLevel: z.string(),
  goals: z.array(z.string()),
  interests: z.array(z.string()),
  dailyMinutes: z.number(),
  learningStyles: z.array(z.string()),
  optionalRegions: z.array(z.string()),
  primaryJourney: z.string(),
  activeJourneys: z.array(z.string()),
});
export type PersonalLearningProfile = z.infer<typeof profileSchema>;
export const stateSchema = z.object({
  version: z.literal(1),
  completedLessons: z.record(z.string(), z.string()),
  conceptMastery: z.record(
    z.string(),
    z.object({
      reviews: z.number(),
      confidence: z.enum(["revisit", "mostly", "comfortable"]),
    }),
  ),
  weakConcepts: z.array(z.string()),
  reviewQueue: z.array(
    z.object({ conceptId: z.string(), due: z.string(), interval: z.number() }),
  ),
  journeyProgress: z.record(z.string(), z.number()),
  recentInterests: z.array(z.string()),
  savedItems: z.array(z.string()),
  learningDays: z.array(z.string()),
  reviewHistory: z.array(
    z.object({
      conceptId: z.string(),
      at: z.string(),
      confidence: z.enum(["revisit", "mostly", "comfortable"]),
    }),
  ),
});
export type LearningState = z.infer<typeof stateSchema>;
export const emptyState: LearningState = {
  version: 1,
  completedLessons: {},
  conceptMastery: {},
  weakConcepts: [],
  reviewQueue: [],
  journeyProgress: {},
  recentInterests: [],
  savedItems: [],
  learningDays: [],
  reviewHistory: [],
};
export interface FutureTutor {
  recommendNextLesson(
    profile: PersonalLearningProfile,
    state: LearningState,
  ): Promise<string>;
  evaluateRecall(
    question: string,
    answer: string,
    context: string,
  ): Promise<{
    understood: string[];
    toAdd: string[];
    strongerAnswer: string;
    assessed: boolean;
  }>;
  explainConcept(concept: string, learnerLevel: string): Promise<string>;
  adaptLessonDifficulty(
    profile: PersonalLearningProfile,
    state: LearningState,
  ): Promise<string>;
  generateReviewQuestion(concept: string): Promise<string>;
  recommendJourney(profile: PersonalLearningProfile): Promise<string>;
}
export function completeLesson(
  state: LearningState,
  id: string,
  journey: string,
  conceptId: string,
  at = new Date(),
): LearningState {
  if (state.completedLessons[id]) return state;
  const day = at.toISOString().slice(0, 10);
  const due = new Date(at);
  due.setDate(due.getDate() + 1);
  return {
    ...state,
    completedLessons: { ...state.completedLessons, [id]: at.toISOString() },
    journeyProgress: {
      ...state.journeyProgress,
      [journey]: (state.journeyProgress[journey] ?? 0) + 1,
    },
    recentInterests: [...new Set([...state.recentInterests, journey])],
    learningDays: [...new Set([...state.learningDays, day])],
    reviewQueue: state.reviewQueue.some((q) => q.conceptId === conceptId)
      ? state.reviewQueue
      : [
          ...state.reviewQueue,
          { conceptId, due: due.toISOString(), interval: 1 },
        ],
  };
}
export function reviewConcept(
  state: LearningState,
  id: string,
  confidence: "revisit" | "mostly" | "comfortable",
  at = new Date(),
): LearningState {
  const old = state.reviewQueue.find((q) => q.conceptId === id);
  const interval =
    confidence === "revisit"
      ? 1
      : confidence === "mostly"
        ? 2
        : old?.interval === 1
          ? 3
          : old?.interval === 3
            ? 7
            : 14;
  const due = new Date(at);
  due.setDate(due.getDate() + interval);
  return {
    ...state,
    reviewQueue: state.reviewQueue.map((q) =>
      q.conceptId === id ? { ...q, interval, due: due.toISOString() } : q,
    ),
    conceptMastery: {
      ...state.conceptMastery,
      [id]: {
        reviews: (state.conceptMastery[id]?.reviews ?? 0) + 1,
        confidence,
      },
    },
    weakConcepts:
      confidence === "revisit"
        ? [...new Set([...state.weakConcepts, id])]
        : state.weakConcepts.filter((x) => x !== id),
    reviewHistory: [
      ...state.reviewHistory,
      { conceptId: id, at: at.toISOString(), confidence },
    ],
    learningDays: [
      ...new Set([...state.learningDays, at.toISOString().slice(0, 10)]),
    ],
  };
}
