import type { LearningState } from "../model";
import { signalSchema, type InteractionSignal } from "./engine";
/** Answer-free, device-local learning evidence. No religious reflections or raw responses. */
export function recordInteraction(
  state: LearningState,
  raw: InteractionSignal,
): LearningState {
  const signal = signalSchema.parse(raw);
  const struggled = signal.struggled && signal.reviewEligible;
  return {
    ...state,
    interactionHistory: [...state.interactionHistory, signal],
    weakConcepts: struggled
      ? [...new Set([...state.weakConcepts, ...signal.conceptIds])]
      : state.weakConcepts,
    // Existing lesson/concept review contract stays intact. Struggle can bring an existing review forward.
    reviewQueue: struggled
      ? [
          ...state.reviewQueue.map((q) =>
            signal.conceptIds.includes(q.conceptId) &&
            q.due > signal.completedAt
              ? { ...q, due: signal.completedAt }
              : q,
          ),
          ...signal.conceptIds
            .filter((id) => !state.reviewQueue.some((q) => q.conceptId === id))
            .map((conceptId) => ({
              conceptId,
              due: signal.completedAt,
              interval: 0,
            })),
        ]
      : state.reviewQueue,
  };
}
