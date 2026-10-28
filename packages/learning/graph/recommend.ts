import type { LearningState, PersonalLearningProfile } from "../model";
import { selectReviewConcepts } from "../memory/sessions";
import {
  betaLessonIds,
  curriculumIndex,
  getJourneyProgress,
  readiness,
  type CurriculumIndex,
} from "./index";
import { subjectAliases } from "./taxonomy";
export function getRecommendedPath({
  state,
  profile,
  now,
  index = curriculumIndex,
  releasedBetaIds = betaLessonIds,
  interestedSubjectIds = profile.interestedSubjectIds ?? [],
  preferredJourneyIds = profile.preferredJourneyIds ?? [],
}: {
  state: LearningState;
  profile: PersonalLearningProfile;
  now: Date;
  index?: CurriculumIndex;
  releasedBetaIds?: ReadonlySet<string>;
  interestedSubjectIds?: string[];
  preferredJourneyIds?: string[];
}) {
  const subjectIds = interestedSubjectIds.flatMap(
    (id) => subjectAliases[id] ?? [id],
  );
  const sortedJourneys = [...index.data.journeys].sort((a, b) => {
    const sa = index.getSubject(a.subjectId)!,
      sb = index.getSubject(b.subjectId)!;
    return (
      index.getDomain(sa.domainId)!.order -
        index.getDomain(sb.domainId)!.order ||
      sa.order - sb.order ||
      a.order - b.order ||
      a.id.localeCompare(b.id)
    );
  });
  const primary = index.getJourney(profile.primaryJourney);
  const completedPrimary =
    primary && getJourneyProgress(state, primary.id, now, index).complete;
  const recentJourneyIds = Object.entries(state.completedLessons)
    .sort((a, b) => b[1].localeCompare(a[1]) || a[0].localeCompare(b[0]))
    .map(([id]) => index.getCurriculumAncestors(id).journey?.id)
    .filter((id): id is string => !!id && !index.getJourney(id)?.optional);
  const order = [
    ...new Set([
      primary?.id,
      ...(completedPrimary ? primary.recommendedNextJourneyIds : []),
      ...preferredJourneyIds,
      ...recentJourneyIds,
      ...profile.activeJourneys,
      ...sortedJourneys
        .filter((j) => subjectIds.includes(j.subjectId))
        .map((j) => j.id),
      index.data.defaultStartingJourneyId,
      ...sortedJourneys.map((j) => j.id),
    ]),
  ].filter((id): id is string => !!id && index.journeyById.has(id));
  const activeId = state.activeLesson?.lessonId;
  const active =
    activeId &&
    !state.completedLessons[activeId] &&
    index.released(activeId, releasedBetaIds)
      ? index.lessonById.get(activeId)
      : undefined;
  const candidates = order
    .flatMap((id) =>
      index
        .getJourneyStages(id)
        .filter((s) => !s.optional && !index.getJourney(id)?.optional)
        .flatMap((s) =>
          s.lessons
            .filter((m) => m.required)
            .sort((a, b) => a.order - b.order)
            .map((m) => index.lessonById.get(m.lessonId)!),
        ),
    )
    .filter(
      (l) =>
        l &&
        !l.optional &&
        !state.completedLessons[l.id] &&
        index.released(l.id, releasedBetaIds),
    );
  const checks = candidates.map((l) => ({
    lesson: l,
    ...readiness(state, index.getPrerequisites(l.id), now),
  }));
  const selected = active ?? checks.find((c) => !c.blockedBy.length)?.lesson;
  const context = selected
    ? index.getCurriculumAncestors(selected.id)
    : undefined;
  const selectedReadiness = selected
    ? readiness(state, index.getPrerequisites(selected.id), now)
    : undefined;
  const blocked = checks.filter((c) => c.blockedBy.length);
  const suggestedReviewConceptIds = [
    ...new Set([
      ...(selectedReadiness?.suggestedReviewConceptIds ?? []),
      ...(!selected ? blocked.flatMap((c) => c.suggestedReviewConceptIds) : []),
    ]),
  ];
  const recommendedReview = selectReviewConcepts(state, now, {
    prerequisiteIds: suggestedReviewConceptIds,
  });
  const reason = active
    ? "Resume your saved lesson."
    : !selected
      ? blocked.length
        ? "Strengthen the required concepts before continuing."
        : "No unfinished released required lessons remain."
      : selectedReadiness?.suggestedReviewConceptIds.length
        ? "Continue learning; a prerequisite refresh is suggested."
        : context?.journey?.id !== primary?.id
          ? "Continue with the next eligible Journey."
          : context?.stage?.lessons.some(
                (m) => !!state.completedLessons[m.lessonId],
              )
            ? "Continue your current Stage."
            : context?.stage?.order
              ? "Continue to the next Stage."
              : "Begin your Journey.";
  return {
    order,
    recommendedLearning: selected
      ? {
          type: active ? ("resume" as const) : ("lesson" as const),
          lessonId: selected.id,
          stageId: selected.stageId,
          journeyId: context!.journey!.id,
          reason,
          blockedBy: selectedReadiness?.blockedBy ?? [],
          suggestedReviewConceptIds,
        }
      : null,
    recommendedReview,
    blockedBy: selected ? [] : blocked.flatMap((c) => c.blockedBy),
    suggestedReviewConceptIds,
    reason,
    complete: !candidates.length && !active,
    depth: profile.contentDepth,
  };
}
export type CurriculumNodeState =
  | "completed"
  | "current"
  | "available"
  | "recommended"
  | "locked"
  | "review_due"
  | "optional"
  | "coming_soon";
export function lessonStates(
  id: string,
  state: LearningState,
  recommendedId: string | undefined,
  now: Date,
  index = curriculumIndex,
  betaIds = betaLessonIds,
): CurriculumNodeState[] {
  const lesson = index.lessonById.get(id);
  if (!lesson || !index.released(id, betaIds)) return ["coming_soon"];
  const result: CurriculumNodeState[] = [];
  if (state.completedLessons[id]) result.push("completed");
  else if (state.activeLesson?.lessonId === id) result.push("current");
  else if (readiness(state, index.getPrerequisites(id), now).blockedBy.length)
    result.push("locked");
  else result.push("available");
  if (id === recommendedId) result.push("recommended");
  if (
    lesson.optional ||
    index.getStage(lesson.stageId)?.lessons.find((m) => m.lessonId === id)
      ?.required === false
  )
    result.push("optional");
  if (
    lesson.primaryConceptIds.some(
      (id) =>
        state.conceptMemory[id] &&
        Date.parse(state.conceptMemory[id].nextReviewAt) <= now.getTime(),
    )
  )
    result.push("review_due");
  return result;
}
