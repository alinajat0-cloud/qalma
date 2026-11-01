import type { LearningState } from "../learning/model";
import { completionTransitions } from "../learning/graph";
/** Called only after the authoritative persisted lesson completion exists. */
export function completionVisual(
  state: LearningState,
  lessonId: string,
  now = new Date(),
) {
  const at = state.completedLessons[lessonId];
  if (!at || !Number.isFinite(Date.parse(at)) || Date.parse(at) > now.getTime())
    return null;
  const before = {
    ...state,
    completedLessons: Object.fromEntries(
      Object.entries(state.completedLessons).filter(([id]) => id !== lessonId),
    ),
  };
  const transition = completionTransitions(before, state, now);
  const key = transition.journeyIds.length
    ? "journey-complete"
    : transition.stageIds.length
      ? "stage-complete"
      : Object.keys(state.completedLessons).length === 1
        ? "first-lesson-complete"
        : "lesson-complete";
  return {
    key,
    receipt: `completion-${lessonId}-${at}`,
    label: key.replaceAll("-", " "),
  };
}
