import type { LearningState } from "../model";
import { lessons, journeys } from "../curriculum";
import { DAY, getConceptMemoryState, timestamp, utcDay } from "./engine";
export function getMemorySummary(
  state: LearningState,
  conceptIds: string[],
  now = new Date(),
) {
  const memories = [...new Set(conceptIds)].flatMap((id) =>
    state.conceptMemory[id] ? [state.conceptMemory[id]] : [],
  );
  const bands = { new: 0, developing: 0, familiar: 0, strong: 0 };
  let readyToRevisit = 0,
    strengthenedThroughReview = 0;
  for (const m of memories) {
    const current = getConceptMemoryState(m, now);
    bands[current.band]++;
    readyToRevisit += Number(current.readyToRevisit);
    strengthenedThroughReview += Number(m.consecutiveSuccessfulReviews > 0);
  }
  return {
    encountered: memories.length,
    ...bands,
    readyToRevisit,
    strengthenedThroughReview,
  };
}
export function getLessonMemorySummary(
  state: LearningState,
  lessonId: string,
  now = new Date(),
) {
  return {
    completed: Boolean(state.completedLessons[lessonId]),
    ...getMemorySummary(
      state,
      lessons.find((l) => l.id === lessonId)?.conceptIds ?? [],
      now,
    ),
  };
}
export function getJourneyMemorySummary(
  state: LearningState,
  journeyId: string,
  now = new Date(),
) {
  const rows = lessons.filter((l) => l.journey === journeyId);
  return {
    lessonsCompleted: rows.filter((l) => state.completedLessons[l.id]).length,
    lessonsAvailable: rows.length,
    ...getMemorySummary(
      state,
      rows.flatMap((l) => l.conceptIds),
      now,
    ),
  };
}
/** Stage 3 supplies final subject membership; no hierarchy is encoded in memory. */
export function getSubjectMemorySummary(
  state: LearningState,
  lessonIds: string[],
  now = new Date(),
) {
  return getMemorySummary(
    state,
    lessons
      .filter((l) => lessonIds.includes(l.id))
      .flatMap((l) => l.conceptIds),
    now,
  );
}
export function prerequisiteReadiness(
  state: LearningState,
  conceptIds: string[],
  now = new Date(),
) {
  return conceptIds.map((conceptId) => ({
    conceptId,
    state: state.conceptMemory[conceptId]
      ? getConceptMemoryState(state.conceptMemory[conceptId], now)
      : null,
  }));
}
export function learningConsistency(state: LearningState, now = new Date()) {
  const days = [
    ...new Set([
      ...Object.values(state.completedLessons).map(utcDay),
      ...state.reviewHistory.map((r) => utcDay(r.at)),
    ]),
  ].sort();
  let longest = 0,
    run = 0;
  days.forEach((day, i) => {
    run =
      i &&
      timestamp(`${day}T00:00:00Z`) - timestamp(`${days[i - 1]}T00:00:00Z`) ===
        DAY
        ? run + 1
        : 1;
    longest = Math.max(longest, run);
  });
  const last = days.at(-1),
    age = last
      ? (timestamp(`${utcDay(now)}T00:00:00Z`) -
          timestamp(`${last}T00:00:00Z`)) /
        DAY
      : Infinity;
  return {
    currentLearningStreak: age >= 0 && age <= 1 ? run : 0,
    longestLearningStreak: longest,
    lastLearningDay: last,
    streakMilestones: [3, 7, 14, 30].filter((n) => longest >= n),
  };
}
export function getLearningProgressSummary(
  state: LearningState,
  now = new Date(),
) {
  return {
    lessonsCompleted: Object.keys(state.completedLessons).length,
    ...getMemorySummary(state, Object.keys(state.conceptMemory), now),
    journeys: journeys.map((j) => ({
      journeyId: j.id,
      ...getJourneyMemorySummary(state, j.id, now),
    })),
    ...learningConsistency(state, now),
  };
}
