import type { LearningState, PersonalLearningProfile } from "../model";
import { lessons } from "../curriculum";
import { getRecommendedPath } from "../graph/recommend";
import {
  curriculumIndex,
  betaLessonIds,
  completionTransitions,
  getStageProgress,
  type CurriculumIndex,
} from "../graph";
import { learningConsistency } from "../memory/progress";
import { utcDay } from "../memory/engine";
import { normalizePreferences } from "./preferences";
export type TodayState =
  | "loading"
  | "resume_learning"
  | "new_learning"
  | "review_priority"
  | "learning_plus_review"
  | "stage_complete"
  | "journey_complete"
  | "done_today"
  | "no_playable_content";
export type TodayAction =
  | { kind: "lesson"; lessonId: string; label: string }
  | { kind: "review"; label: string };
export function getTodayModel({
  state,
  profile,
  now,
  ready = true,
  index = curriculumIndex,
}: {
  state: LearningState;
  profile: PersonalLearningProfile | null;
  now: Date;
  ready?: boolean;
  index?: CurriculumIndex;
}) {
  if (!ready || !profile)
    return {
      kind: "loading" as TodayState,
      primaryAction: null as TodayAction | null,
      reviewAction: null as TodayAction | null,
      completedToday: false,
      heading: "Loading your learning",
      detail: "",
      learnedCount: 0,
      reviewedCount: 0,
    };
  const p = normalizePreferences(profile, index),
    path = getRecommendedPath({ state, profile: p, now, index }),
    day = utcDay(now);
  const learned = Object.entries(state.completedLessons)
    .filter(
      ([id, at]) =>
        index.lessonById.has(id) &&
        utcDay(at) === day &&
        Date.parse(at) <= now.getTime(),
    )
    .sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
  const reviewedCount = new Set(
    state.reviewHistory
      .filter((r) => utcDay(r.at) === day)
      .map((r) => r.conceptId),
  ).size;
  const latest = learned.at(-1);
  const before = latest
    ? {
        ...state,
        completedLessons: Object.fromEntries(
          Object.entries(state.completedLessons).filter(
            ([id]) => id !== latest[0],
          ),
        ),
      }
    : state;
  const transition = completionTransitions(before, state, now, index);
  const completionEvent = transition.journeyIds.length
    ? {
        kind: "journey" as const,
        id: transition.journeyIds[0],
        title: index.getJourney(transition.journeyIds[0])!.title,
      }
    : transition.stageIds.length
      ? {
          kind: "stage" as const,
          id: transition.stageIds[0],
          title: index.getStage(transition.stageIds[0])!.title,
        }
      : undefined;
  const learning = path.recommendedLearning,
    reviewCount = path.recommendedReview.length;
  let kind: TodayState,
    primaryAction: TodayAction | null = null;
  if (learning?.type === "resume") {
    kind = "resume_learning";
    primaryAction = {
      kind: "lesson",
      lessonId: learning.lessonId,
      label: "Continue lesson",
    };
  } else if (!learned.length && learning) {
    kind = reviewCount ? "learning_plus_review" : "new_learning";
    primaryAction = {
      kind: "lesson",
      lessonId: learning.lessonId,
      label: "Start next lesson",
    };
  } else if (reviewCount) {
    kind = "review_priority";
    primaryAction = {
      kind: "review",
      label: `Review ${reviewCount} ${reviewCount === 1 ? "idea" : "ideas"}`,
    };
  } else if (
    learned.length ||
    reviewedCount ||
    (path.complete &&
      index.data.lessons.some((l) => index.released(l.id, betaLessonIds)) &&
      Object.keys(state.completedLessons).length)
  )
    kind = "done_today";
  else kind = "no_playable_content";
  const completedToday = kind === "done_today";
  if (completionEvent && learning?.type !== "resume")
    kind =
      completionEvent.kind === "journey"
        ? "journey_complete"
        : "stage_complete";
  const current = index.getCurriculumAncestors(
    learning?.lessonId ?? latest?.[0] ?? "",
  );
  const lesson = lessons.find((l) => l.id === learning?.lessonId);
  return {
    kind,
    primaryAction,
    reviewAction:
      primaryAction?.kind === "lesson" && reviewCount
        ? {
            kind: "review" as const,
            label: `Also today · ${reviewCount} ideas to revisit`,
          }
        : null,
    completedToday,
    completionEvent,
    nextLearning: learning,
    currentJourney: current.journey,
    currentStage: current.stage,
    stageProgress: current.stage
      ? getStageProgress(state, current.stage.id, now, index)
      : undefined,
    streak: learningConsistency(state, now).currentLearningStreak,
    learnedCount: learned.length,
    reviewedCount,
    reviewCount,
    heading: completionEvent
      ? `${completionEvent.kind === "journey" ? "Journey" : "Stage"} complete.`
      : completedToday
        ? "You’re done for today."
        : kind === "review_priority"
          ? "A short review."
          : kind === "no_playable_content"
            ? "Your learning place is saved."
            : kind === "resume_learning"
              ? "Pick up where you left off."
              : "One meaningful idea.",
    detail:
      completionEvent?.title ??
      (completedToday
        ? "Let today’s learning settle. There’s no need to do more."
        : primaryAction?.kind === "lesson"
          ? (lesson?.title ?? "Continue learning")
          : kind === "review_priority"
            ? path.blockedBy.length
              ? "Strengthen an idea before continuing."
              : "Bring familiar ideas back to mind."
            : path.blockedBy.length
              ? "The next lesson needs a foundation that is not ready yet. You can explore available Journeys in Learn."
              : "More learning will appear here when it’s available."),
    reason: path.reason,
    suggestedReviewConceptIds: path.suggestedReviewConceptIds,
  };
}
