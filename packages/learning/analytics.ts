import { z } from "zod";
/** Vendor-free, opt-in contract. No network transport, identifier, profile, or answer text. */
export const learningEventSchema = z.discriminatedUnion("name", [
  z
    .object({
      name: z.enum([
        "onboarding_complete",
        "first_lesson_complete",
        "journey_continue",
        "review_complete",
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
      depth: z.enum(["foundation", "deeper"]),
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
