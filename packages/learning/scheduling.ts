import { z } from "zod";
/** Versioned SM-2 adapter. Offline and deterministic; replace behind this contract if FSRS is adopted. */
export const scheduleSchema = z.object({
  algorithm: z.literal("sm2-v1"),
  repetitions: z.number().int().nonnegative(),
  ease: z.number().min(1.3).max(3),
});
export type Schedule = z.infer<typeof scheduleSchema>;
export type RecallRating = "again" | "hard" | "good" | "easy";
export function scheduleReview(
  previous: { interval: number; schedule?: Schedule },
  rating: RecallRating,
  at: Date,
) {
  if (!Number.isFinite(at.getTime())) throw new Error("Invalid review date");
  const old = previous.schedule ?? {
    algorithm: "sm2-v1" as const,
    repetitions: previous.interval > 1 ? 1 : 0,
    ease: 2.5,
  };
  const quality = { again: 1, hard: 3, good: 4, easy: 5 }[rating];
  const ease = Math.max(
    1.3,
    Math.min(3, old.ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
  );
  const repetitions = quality < 3 ? 0 : old.repetitions + 1;
  const interval =
    repetitions <= 1
      ? 1
      : repetitions === 2
        ? 6
        : Math.max(1, Math.round(previous.interval * old.ease));
  return {
    interval,
    due: new Date(at.getTime() + interval * 86400000).toISOString(),
    schedule: { algorithm: "sm2-v1" as const, repetitions, ease },
  };
}
