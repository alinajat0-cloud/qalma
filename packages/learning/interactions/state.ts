import {
  aggregateEvidence,
  evidenceId,
  migrateMemory,
  projectMemoryQueue,
} from "../memory/state";
import type { LearningState } from "../model";
import { signalSchema, type InteractionSignal } from "./engine";
/** Answer-free, device-local learning evidence. No religious reflections or raw responses. */
export function recordInteraction(
  state: LearningState,
  raw: InteractionSignal,
): LearningState {
  const signal = signalSchema.parse(raw);
  state = migrateMemory(state);
  if (state.memoryEvidenceIds[evidenceId(signal)]) return state;
  state = aggregateEvidence(state, signal);
  const struggled = signal.struggled && signal.reviewEligible;
  const conceptMemory = { ...state.conceptMemory };
  if (struggled)
    for (const id of signal.conceptIds)
      conceptMemory[id] = {
        ...conceptMemory[id],
        nextReviewAt: signal.completedAt,
      };
  return projectMemoryQueue({
    ...state,
    conceptMemory,
    interactionHistory: [...state.interactionHistory, signal],
    weakConcepts: [
      ...new Set([...state.weakConcepts, ...signal.conceptIds]),
    ].filter((id) =>
      conceptMemory[id]
        ? conceptMemory[id].struggle > 0
        : state.weakConcepts.includes(id),
    ),
  });
}
