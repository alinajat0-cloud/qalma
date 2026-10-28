import {
  curriculumIndex,
  betaLessonIds,
  getJourneyProgress,
  readiness,
  type CurriculumIndex,
} from "../graph";
import { getRecommendedPath } from "../graph/recommend";
import { isVisible } from "../graph/schema";
import { subjectAliases } from "../graph/taxonomy";
import type { LearningState, PersonalLearningProfile } from "../model";
export function getJourneySummary(
  id: string,
  state: LearningState,
  now: Date,
  index = curriculumIndex,
) {
  const j = index.getJourney(id);
  if (!j) return null;
  const released = index
    .getJourneyStages(id)
    .flatMap((s) => index.getStageLessons(s.id))
    .filter((l) => index.released(l.id, betaLessonIds));
  const progress = getJourneyProgress(state, id, now, index);
  return {
    id: j.id,
    title: j.title,
    description: j.description,
    subjectId: j.subjectId,
    visualKey: `journey:${j.id}`,
    playable: released.length > 0,
    lessonCount: released.length || null,
    completed: progress.lessonsCompleted,
    complete: progress.complete,
    editorialStatus: j.editorialStatus,
    nextLessonId:
      state.activeLesson &&
      released.some((l) => l.id === state.activeLesson?.lessonId) &&
      !state.completedLessons[state.activeLesson.lessonId]
        ? state.activeLesson.lessonId
        : (released.find(
            (l) =>
              !state.completedLessons[l.id] &&
              !readiness(state, index.getPrerequisites(l.id), now).blockedBy
                .length,
          )?.id ??
          (released.every((l) => state.completedLessons[l.id])
            ? released[0]?.id
            : undefined)),
  };
}
export function getLearnModel(
  profile: PersonalLearningProfile,
  state: LearningState,
  now: Date,
  domainId?: string,
  index: CurriculumIndex = curriculumIndex,
) {
  const path = getRecommendedPath({ profile, state, now, index });
  const domains = index.data.domains
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((d) => ({
      id: d.id,
      title: d.title,
      visualKey: `domain:${d.id}`,
      subjectCount: d.subjectIds.length,
    }));
  const selectedDomain = domains.find((d) => d.id === domainId);
  const subjects = index.data.subjects
    .filter(
      (s) =>
        isVisible(s) && (!selectedDomain || s.domainId === selectedDomain.id),
    )
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .map((s) => {
      const journeys = s.journeyIds
        .map((id) => getJourneySummary(id, state, now, index))
        .filter((j) => j !== null);
      return {
        id: s.id,
        title: s.title,
        domainId: s.domainId,
        visualKey: `subject:${s.id}`,
        playable: journeys.some((j) => j.playable),
        journeyCount: journeys.filter((j) => j.playable).length,
      };
    });
  return {
    domains,
    subjects,
    selectedDomain,
    recommended: path.recommendedLearning
      ? getJourneySummary(path.recommendedLearning.journeyId, state, now, index)
      : null,
    activeJourneys: profile.activeJourneys
      .map((id) => getJourneySummary(id, state, now, index))
      .filter((j) => j?.playable && !j.complete),
    comingSoon: subjects.filter((s) => !s.playable),
  };
}
export function getSubjectModel(
  id: string,
  state: LearningState,
  now: Date,
  index = curriculumIndex,
) {
  const canonicalId = index.subjectById.has(id) ? id : subjectAliases[id]?.[0];
  const s = canonicalId ? index.getSubject(canonicalId) : undefined;
  if (!s || !isVisible(s)) return null;
  const journeys = s.journeyIds
    .map((id) => getJourneySummary(id, state, now, index))
    .filter((j) => j !== null);
  return {
    id: s.id,
    title: s.title,
    description: s.description,
    visualKey: `subject:${s.id}`,
    journeys,
    comingSoon: !journeys.some((j) => j.playable),
  };
}
