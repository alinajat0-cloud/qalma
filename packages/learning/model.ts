import { z } from "zod";
import { memorySchema, sessionSchema } from "./memory/schema";
import { signalSchema } from "./interactions/engine";
import { scheduleReview, scheduleSchema } from "./scheduling";
// Zod strips obsolete profile fields when older snapshots are read. Progress lives separately.
export const profileSchema = z.object({
  version: z.union([z.literal(1), z.literal(2)]).transform(() => 2 as const),
  learnerStage: z.literal("adult").default("adult"),
  onboardingComplete: z.boolean().optional(),
  onboardingAdultConfirmed: z.boolean().optional(),
  onboardingVersion: z.literal(1).optional(),
  onboardingStep: z.number().int().min(0).max(6).optional(),
  legacyOnboardingMigration: z.boolean().optional(),
  learnerExperience: z
    .enum(["beginning", "some_basics", "comfortable", "deeper"])
    .catch("beginning")
    .optional(),
  interestedSubjectIds: z.array(z.string()).catch([]).optional(),
  preferredJourneyIds: z.array(z.string()).catch([]).optional(),
  contentDepth: z
    .enum(["foundation", "comfortable", "deeper"])
    .default("foundation")
    .catch("foundation"),
  newToTerminology: z.boolean().default(true).catch(true),
  interests: z.array(z.string()).catch([]),
  primaryJourney: z.string().catch("foundations"),
  activeJourneys: z.array(z.string()).catch([]),
});
export type PersonalLearningProfile = z.infer<typeof profileSchema>;
export const stateSchema = z.object({
  memoryVersion: z.union([z.literal(0), z.literal(1)]).default(0),
  conceptMemory: z.record(z.string(), memorySchema).default({}),
  memoryEvidenceIds: z.record(z.string(), z.boolean()).default({}),
  activeReview: sessionSchema.nullable().default(null),
  reviewSessions: z.array(sessionSchema).default([]),
  interactionHistory: z.array(signalSchema).default([]),
  lessonReached: z.record(z.string(), z.array(z.string())).default({}),
  sensory: z
    .object({ sound: z.boolean(), haptics: z.boolean() })
    .default({ sound: false, haptics: true }),
  methodIntroduced: z.boolean().default(false),
  version: z.union([z.literal(1), z.literal(2)]).transform(() => 2 as const),
  activeLesson: z
    .object({
      lessonId: z.string(),
      blockId: z.string(),
      depth: z.enum(["foundation", "comfortable", "deeper"]),
      newToTerminology: z.boolean(),
    })
    .nullable()
    .default(null),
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
    z.object({
      conceptId: z.string(),
      due: z.string(),
      interval: z.number().nonnegative(),
      schedule: scheduleSchema.optional(),
    }),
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
  memoryVersion: 0,
  conceptMemory: {},
  memoryEvidenceIds: {},
  activeReview: null,
  reviewSessions: [],
  interactionHistory: [],
  lessonReached: {},
  sensory: { sound: false, haptics: true },
  methodIntroduced: false,
  version: 2,
  activeLesson: null,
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
  const due = new Date(at.getTime() + 86400000);
  return {
    ...state,
    activeLesson:
      state.activeLesson?.lessonId === id ? null : state.activeLesson,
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
  if (!old) return state;
  const scheduled = scheduleReview(
    old,
    ({ revisit: "again", mostly: "hard", comfortable: "good" } as const)[
      confidence
    ],
    at,
  );
  return {
    ...state,
    reviewQueue: state.reviewQueue.map((q) =>
      q.conceptId === id ? { ...q, ...scheduled } : q,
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
