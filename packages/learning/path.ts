import { utcDay } from "./memory/engine";
import { journeys, lessons } from "./curriculum";
import type { LearningState, PersonalLearningProfile } from "./model";
import {
  betaLessonIds,
  curriculumIndex,
  getStageProgress,
  readiness,
} from "./graph";
import { getRecommendedPath } from "./graph/recommend";
export type NodeState =
  "locked" | "available" | "current" | "completed" | "review";
export type PathNode = {
  id: string;
  kind: "lesson" | "review" | "milestone";
  title: string;
  state: NodeState;
  prerequisites: string[];
  lessonId?: string;
  conceptId?: string;
};
export type PathStage = {
  id: string;
  title: string;
  journeyId: string;
  nodes: PathNode[];
  complete: boolean;
  done: number;
  total: number;
};
/** Stable IDs come from curriculum. A path is derived from durable profile + progress, never model output. */
export function recommendedPath(
  profile: PersonalLearningProfile,
  state: LearningState,
  now = new Date(),
) {
  const recommendation = getRecommendedPath({ profile, state, now });
  const order = recommendation.order;
  const orderedLessons = order.flatMap((id) =>
    curriculumIndex
      .getJourneyStages(id)
      .flatMap((s) => curriculumIndex.getStageLessons(s.id))
      .map((row) => lessons.find((l) => l.id === row.id)!),
  );
  const nextLesson =
    lessons.find(
      (l) => l.id === recommendation.recommendedLearning?.lessonId,
    ) ?? null;
  const active =
    recommendation.recommendedLearning?.type === "resume" ? nextLesson : null;
  const stages: PathStage[] = order.flatMap((journeyId) => {
    const j = journeys.find((j) => j.id === journeyId)!;
    return curriculumIndex.getJourneyStages(journeyId).map((stage, index) => {
      const rows = curriculumIndex
        .getStageLessons(stage.id)
        .map((row) => lessons.find((l) => l.id === row.id)!);
      const progress = getStageProgress(state, stage.id, now);
      const done = progress.lessonsCompleted;
      const nodes: PathNode[] = rows.map((l) => {
        const prerequisites = curriculumIndex.getPrerequisites(l.id);
        const blocked =
          !curriculumIndex.released(l.id, betaLessonIds) ||
          readiness(state, prerequisites, now).blockedBy.length > 0;
        const completed = !!state.completedLessons[l.id];
        return {
          id: l.id,
          kind: "lesson",
          title: l.title,
          lessonId: l.id,
          prerequisites: prerequisites.map((p) => p.conceptId),
          state: completed
            ? "completed"
            : l.id === nextLesson?.id
              ? "current"
              : !blocked
                ? "available"
                : "locked",
        };
      });
      const concepts = rows.flatMap((l) => l.conceptIds);
      const due = state.reviewQueue.find(
        (q) =>
          concepts.includes(q.conceptId) && Date.parse(q.due) <= now.getTime(),
      );
      const reviewed = concepts.some((id) =>
        state.reviewHistory.some((r) => r.conceptId === id),
      );
      nodes.push({
        id: `${journeyId}-${index}-review`,
        kind: "review",
        title: due
          ? "This idea has returned"
          : reviewed
            ? "Memory practice begun"
            : "A moment to remember",
        state: due ? "review" : reviewed ? "completed" : "locked",
        conceptId: due?.conceptId,
        prerequisites: rows.map((l) => l.id),
      });
      nodes.push({
        id: `${journeyId}-${index}-milestone`,
        kind: "milestone",
        title: `${j.subject} · chapter ${index + 1}`,
        state: done === rows.length ? "completed" : "locked",
        prerequisites: rows.map((l) => l.id),
      });
      return {
        id: stage.id,
        title: stage.title,
        journeyId,
        nodes,
        done,
        total: progress.lessonsRequired,
        complete: progress.complete,
      };
    });
  });
  const day = utcDay;
  const dueNow = recommendation.recommendedReview[0]?.memory;
  const learnedToday = Object.values(state.completedLessons).some(
    (at) => day(new Date(at)) === day(now),
  );
  const nextStep = active
    ? { kind: "lesson" as const, lessonId: active.id }
    : !learnedToday && nextLesson
      ? { kind: "lesson" as const, lessonId: nextLesson.id }
      : dueNow
        ? { kind: "review" as const, conceptId: dueNow.conceptId }
        : learnedToday
          ? { kind: "rest" as const }
          : nextLesson
            ? { kind: "lesson" as const, lessonId: nextLesson.id }
            : { kind: "complete" as const };
  const currentStage =
    stages.find((s) => s.nodes.some((n) => n.lessonId === nextLesson?.id)) ??
    stages.at(-1);
  return {
    id: "personal-path-v1",
    nextStep,
    title: "Your path of understanding",
    order,
    stages,
    currentStage,
    nextLesson,
    completed: orderedLessons.filter((l) => state.completedLessons[l.id])
      .length,
    total: orderedLessons.length,
    complete: recommendation.complete,
    recommendedLearning: recommendation.recommendedLearning,
    recommendedReview: recommendation.recommendedReview,
    blockedBy: recommendation.blockedBy,
    suggestedReviewConceptIds: recommendation.suggestedReviewConceptIds,
    branches: journeys.filter((j) => j.id !== nextLesson?.journey),
    reason: recommendation.reason,
    depth: profile.contentDepth,
  };
}
