import { z } from "zod";
/** Vendor-free, opt-in contract. No network transport, identifier, profile, or answer text. */
export const learningEventSchema = z.discriminatedUnion("name", [
  z
    .object({
      name: z.enum([
        "lesson_started",
        "lesson_completed",
        "interaction_started",
        "interaction_completed",
        "interaction_retry",
        "misconception_selected",
        "recall_completed",
        "depth_changed",
      ]),
      lessonId: z.string().max(100),
      interactionId: z.string().max(100).optional(),
      depth: z.enum(["foundation", "comfortable", "deeper"]),
      misconceptionIds: z.array(z.string().max(150)).max(20).optional(),
    })
    .strict(),
  z
    .object({
      name: z.enum([
        "onboarding_complete",
        "onboarding_started",
        "onboarding_completed",
        "onboarding_depth_selected",
        "onboarding_interest_selected",
        "today_primary_action",
        "learn_journey_opened",
        "library_item_opened",
        "lesson_resume",
        "source_opened",
        "disagreement_opened",
        "daily_complete",
        "first_lesson_complete",
        "journey_continue",
        "review_complete",
        "review_session_started",
        "review_item_attempted",
        "review_session_completed",
        "lesson_abandon",
        "explain_differently",
        "tutor_feedback",
      ]),
    })
    .strict(),
  z
    .object({
      name: z.literal("return"),
      window: z.enum(["day1", "day7", "later"]),
    })
    .strict(),
  z
    .object({
      name: z.literal("depth_used"),
      depth: z.enum(["foundation", "comfortable", "deeper"]),
    })
    .strict(),
]);
export type LearningEvent = z.infer<typeof learningEventSchema>;
export type LearningEventSink = (event: LearningEvent) => void;
export function emitLearningEvent(
  event: LearningEvent,
  consent: boolean,
  sink?: LearningEventSink,
) {
  if (consent && sink) sink(learningEventSchema.parse(event));
}

// The host can attach an explicitly consented beta collector. Default is no collection.
let betaSink: LearningEventSink | undefined;
export function configureLearningAnalytics(
  consent: boolean,
  sink?: LearningEventSink,
) {
  betaSink = consent ? sink : undefined;
}
export function trackLearningEvent(event: LearningEvent) {
  try {
    emitLearningEvent(event, Boolean(betaSink), betaSink);
  } catch {
    /* Optional telemetry must never block learning. */
  }
}
