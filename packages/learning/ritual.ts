import { recommendedPath } from "./path";
import { lessons, journeys } from "./curriculum";
import type { LearningState, PersonalLearningProfile } from "./model";
export function localDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
/** One new lesson plus at most two due concepts. No separate completion state to drift. */
export function dailyRitual(
  profile: PersonalLearningProfile,
  state: LearningState,
  now = new Date(),
) {
  const day = localDay(now);
  const learned = lessons.filter(
    (l) =>
      state.completedLessons[l.id] &&
      localDay(new Date(state.completedLessons[l.id])) === day,
  );
  const reviewed = new Set(
    state.reviewHistory
      .filter((r) => localDay(new Date(r.at)) === day)
      .map((r) => r.conceptId),
  );
  const dueAtStart = state.reviewQueue
    .filter(
      (q) => Date.parse(q.due) <= now.getTime() && !reviewed.has(q.conceptId),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  const due = dueAtStart.slice(0, Math.max(0, 2 - reviewed.size));
  const active =
    state.activeLesson && !state.completedLessons[state.activeLesson.lessonId]
      ? lessons.find((l) => l.id === state.activeLesson!.lessonId)
      : undefined;
  const journey =
    journeys.find(
      (j) =>
        j.id ===
        (active?.journey ??
          learned.at(-1)?.journey ??
          recommendedPath(profile, state, now).nextLesson?.journey ??
          profile.primaryJourney),
    ) ?? journeys[0];
  const next = active ?? recommendedPath(profile, state, now).nextLesson;
  return {
    day,
    journey,
    learned,
    due,
    reviewed: reviewed.size,
    next,
    done: (learned.length > 0 || !next) && due.length === 0 && !active,
    nextReview: state.reviewQueue
      .filter((q) => Date.parse(q.due) > now.getTime())
      .sort((a, b) => a.due.localeCompare(b.due))[0]?.due,
    remembered: Object.values(state.conceptMastery).filter(
      (c) => c.confidence === "comfortable",
    ).length,
  };
}
