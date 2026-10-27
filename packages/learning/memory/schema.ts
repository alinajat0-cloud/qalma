import { z } from "zod";
import { interactionSchema } from "../interactions/schema";
import { signalSchema } from "../interactions/engine";
export const memorySchema = z.object({
  conceptId: z.string(),
  firstSeenAt: z.string().datetime(),
  lastSeenAt: z.string().datetime(),
  lastReviewedAt: z.string().datetime().optional(),
  exposureCount: z.number().int().nonnegative(),
  successfulEvidenceCount: z.number().int().nonnegative(),
  struggleCount: z.number().int().nonnegative(),
  strength: z.number().min(0).max(100),
  struggle: z.number().nonnegative(),
  nextReviewAt: z.string().datetime(),
  lastInteractionType: z.string().optional(),
  misconceptions: z.record(z.string(), z.number().int().nonnegative()),
  consecutiveSuccessfulReviews: z.number().int().nonnegative(),
  consecutiveStruggledReviews: z.number().int().nonnegative(),
  sourceLessonIds: z.array(z.string()),
  successfulDays: z.array(z.string()),
  objectiveSuccesses: z.number().int().nonnegative(),
  updatedAt: z.string().datetime(),
});
export type ConceptMemory = z.infer<typeof memorySchema>;
export const reviewReasonSchema = z.enum([
  "overdue",
  "recent struggle",
  "recurring misconception",
  "prerequisite refresh",
  "reinforcement",
]);
export const sessionSchema = z.object({
  id: z.string(),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional(),
  items: z.array(
    z.object({
      conceptId: z.string(),
      lessonId: z.string(),
      reason: reviewReasonSchema,
      activity: interactionSchema,
    }),
  ),
  results: z.record(z.string(), signalSchema),
});
export type ReviewSession = z.infer<typeof sessionSchema>;
