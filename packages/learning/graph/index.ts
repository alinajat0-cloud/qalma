import type { Curriculum, Prerequisite, Release } from "./schema";
import { isPlayable } from "./schema";
import { curriculum } from "./registry";
import { prerequisiteReadiness, getMemorySummary } from "../memory/progress";
import type { LearningState } from "../model";
export function createCurriculumIndex(data: Curriculum) {
  const map = <T extends { id: string }>(rows: T[]) =>
    new Map(rows.map((r) => [r.id, r]));
  const domainById = map(data.domains),
    subjectById = map(data.subjects),
    journeyById = map(data.journeys),
    stageById = map(data.stages),
    lessonById = map(data.lessons);
  const lessonToStage = new Map(
    data.lessons.map((l) => [l.id, stageById.get(l.stageId)!]),
  );
  const getJourneyStages = (id: string) =>
    (journeyById.get(id)?.stageIds ?? [])
      .map((id) => stageById.get(id)!)
      .filter(Boolean)
      .sort((a, b) => a.order - b.order);
  const getStageLessons = (id: string) =>
    [...(stageById.get(id)?.lessons ?? [])]
      .sort((a, b) => a.order - b.order)
      .map((m) => lessonById.get(m.lessonId)!)
      .filter(Boolean);
  const getCurriculumAncestors = (id: string) => {
    const lesson = lessonById.get(id),
      stage = lessonToStage.get(id),
      journey = stage && journeyById.get(stage.journeyId),
      subject = journey && subjectById.get(journey.subjectId),
      domain = subject && domainById.get(subject.domainId);
    return { lesson, stage, journey, subject, domain };
  };
  const getPrerequisites = (id: string): Prerequisite[] => {
    const { lesson, stage, journey } = getCurriculumAncestors(id);
    return [
      ...(journey?.prerequisites ?? []),
      ...(stage?.prerequisites ?? []),
      ...(lesson?.prerequisites ?? []),
    ];
  };
  const released = (id: string, betaIds: ReadonlySet<string> = new Set()) => {
    const { lesson, stage, journey, subject } = getCurriculumAncestors(id);
    return [lesson, stage, journey, subject].every(
      (r) => r && isPlayable(r as Release, betaIds.has(id)),
    );
  };
  return {
    data,
    domainById,
    subjectById,
    journeyById,
    stageById,
    lessonById,
    lessonToStage,
    getDomain: (id: string) => domainById.get(id),
    getSubject: (id: string) => subjectById.get(id),
    getJourney: (id: string) => journeyById.get(id),
    getStage: (id: string) => stageById.get(id),
    getLessonStage: (id: string) => lessonToStage.get(id),
    getJourneyStages,
    getStageLessons,
    getCurriculumAncestors,
    getPrerequisites,
    released,
    getNextStage: (id: string) => {
      const s = stageById.get(id);
      return s && getJourneyStages(s.journeyId).find((r) => r.order > s.order);
    },
    getNextLesson: (id: string) => {
      const stage = lessonToStage.get(id);
      if (!stage) return;
      const rows = getJourneyStages(stage.journeyId).flatMap((s) =>
        getStageLessons(s.id),
      );
      return rows[rows.findIndex((l) => l.id === id) + 1];
    },
    getNextJourney: (id: string) => {
      const j = journeyById.get(id);
      return (
        j?.recommendedNextJourneyIds
          .map((next) => journeyById.get(next))
          .find(Boolean) ??
        data.journeys
          .filter((r) => r.subjectId === j?.subjectId && r.order > j.order)
          .sort((a, b) => a.order - b.order)[0]
      );
    },
  };
}
export type CurriculumIndex = ReturnType<typeof createCurriculumIndex>;
export const curriculumIndex = createCurriculumIndex(curriculum);
/** Explicit owner-approved grandfathered beta release list, not blanket permission for future drafts. */
export const betaLessonIds: ReadonlySet<string> = new Set([
  "foundations-islam",
  "foundations-iman",
  "foundations-tawhid",
  "foundations-niyyah",
  "foundations-ihsan",
  "hadith-hadith",
  "hadith-sunnah",
  "hadith-isnad",
  "hadith-matn",
  "hadith-sahih",
  "schools-madhhab",
  "schools-fiqh",
  "schools-ijtihad",
  "schools-qiyas",
  "schools-ijma",
  "character-ikhlas",
  "character-sabr",
  "character-tawakkul",
  "character-dhikr",
  "character-muhasabah",
]);
export function readiness(
  state: LearningState,
  prerequisites: Prerequisite[],
  now: Date,
) {
  const states = prerequisiteReadiness(
    state,
    prerequisites.map((p) => p.conceptId),
    now,
  );
  const unmet = prerequisites.filter((p, i) => {
    const memory = states[i].state;
    return (
      !memory ||
      memory.needsReinforcement ||
      (p.minimumState === "familiar"
        ? !["familiar", "strong"].includes(memory.band)
        : memory.band === "new")
    );
  });
  return {
    blockedBy: unmet.filter((p) => p.mode === "required"),
    suggestedReviewConceptIds: [...new Set(unmet.map((p) => p.conceptId))],
  };
}
export function getStageProgress(
  state: LearningState,
  id: string,
  now = new Date(),
  index = curriculumIndex,
) {
  const stage = index.getStage(id),
    required =
      stage?.lessons.filter(
        (m) => m.required && !index.lessonById.get(m.lessonId)?.optional,
      ) ?? [];
  const lessonsCompleted = required.filter(
    (m) => state.completedLessons[m.lessonId],
  ).length;
  return {
    lessonsCompleted,
    lessonsRequired: required.length,
    complete: !!stage?.lessons.length && lessonsCompleted === required.length,
    memory: getMemorySummary(
      state,
      index
        .getStageLessons(id)
        .flatMap((l) => [...l.primaryConceptIds, ...l.reinforcementConceptIds]),
      now,
    ),
    status: stage?.status,
  };
}
export function getJourneyProgress(
  state: LearningState,
  id: string,
  now = new Date(),
  index = curriculumIndex,
) {
  const stages = index.getJourneyStages(id).filter((s) => !s.optional);
  const progress = stages.map((s) => getStageProgress(state, s.id, now, index));
  return {
    stagesCompleted: progress.filter((p) => p.complete).length,
    stagesRequired: stages.length,
    complete: stages.length > 0 && progress.every((p) => p.complete),
    lessonsCompleted: progress.reduce((n, p) => n + p.lessonsCompleted, 0),
    lessonsRequired: progress.reduce((n, p) => n + p.lessonsRequired, 0),
    memory: getMemorySummary(
      state,
      index
        .getJourneyStages(id)
        .flatMap((s) => index.getStageLessons(s.id))
        .flatMap((l) => [...l.primaryConceptIds, ...l.reinforcementConceptIds]),
      now,
    ),
    status: index.getJourney(id)?.status,
  };
}
export function getSubjectProgress(
  state: LearningState,
  id: string,
  now = new Date(),
  index = curriculumIndex,
) {
  const ids = index.getSubject(id)?.journeyIds ?? [];
  const progress = ids
    .filter((id) => !index.getJourney(id)?.optional)
    .map((id) => getJourneyProgress(state, id, now, index));
  return {
    journeysCompleted: progress.filter((p) => p.complete).length,
    journeysRequired: progress.length,
    complete: progress.length > 0 && progress.every((p) => p.complete),
    memory: getMemorySummary(
      state,
      ids
        .flatMap((id) => index.getJourneyStages(id))
        .flatMap((s) => index.getStageLessons(s.id))
        .flatMap((l) => [...l.primaryConceptIds, ...l.reinforcementConceptIds]),
      now,
    ),
    status: index.getSubject(id)?.status,
  };
}
export function getDomainProgress(
  state: LearningState,
  id: string,
  now = new Date(),
  index = curriculumIndex,
) {
  const subjects = (index.getDomain(id)?.subjectIds ?? []).map((id) => ({
    id,
    ...getSubjectProgress(state, id, now, index),
  }));
  return {
    subjects,
    subjectsCompleted: subjects.filter((s) => s.complete).length,
    subjectsTotal: subjects.length,
    complete: subjects.length > 0 && subjects.every((s) => s.complete),
  };
}
export function completionTransitions(
  before: LearningState,
  after: LearningState,
  now = new Date(),
  index = curriculumIndex,
) {
  return {
    stageIds: index.data.stages
      .filter(
        (s) =>
          !getStageProgress(before, s.id, now, index).complete &&
          getStageProgress(after, s.id, now, index).complete,
      )
      .map((s) => s.id),
    journeyIds: index.data.journeys
      .filter(
        (j) =>
          !getJourneyProgress(before, j.id, now, index).complete &&
          getJourneyProgress(after, j.id, now, index).complete,
      )
      .map((j) => j.id),
  };
}
