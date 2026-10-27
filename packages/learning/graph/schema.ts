/** Curriculum metadata is independent of persisted learner state and presentation depth. */
export type ContentStatus =
  | "planned"
  | "authored"
  | "source_grounded"
  | "reviewed"
  | "playable"
  | "coming_soon"
  | "unavailable";
export type Prerequisite = {
  conceptId: string;
  mode: "required" | "recommended";
  minimumState?: "developing" | "familiar";
};
export type Release = {
  status: ContentStatus;
  editorialStatus: "draft" | "source_grounded" | "reviewed";
  optional?: boolean;
};
export type Domain = {
  id: string;
  title: string;
  description: string;
  order: number;
  subjectIds: string[];
};
export type Subject = Release & {
  id: string;
  domainId: string;
  title: string;
  description: string;
  order: number;
  journeyIds: string[];
};
export type CurriculumJourney = Release & {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  order: number;
  stageIds: string[];
  prerequisites: Prerequisite[];
  recommendedNextJourneyIds: string[];
  estimatedLessons?: number;
  startingDepth?: "foundation" | "comfortable" | "deeper";
};
export type Stage = Release & {
  id: string;
  journeyId: string;
  title: string;
  description: string;
  order: number;
  lessons: { lessonId: string; order: number; required: boolean }[];
  prerequisites: Prerequisite[];
};
export type CurriculumLesson = Release & {
  id: string;
  stageId: string;
  primaryConceptIds: string[];
  reinforcementConceptIds: string[];
  prerequisites: Prerequisite[];
};
export type Curriculum = {
  version: number;
  defaultStartingJourneyId: string;
  domains: Domain[];
  subjects: Subject[];
  journeys: CurriculumJourney[];
  stages: Stage[];
  lessons: CurriculumLesson[];
  conceptIds: string[];
};
/** Release and specialist review are deliberately separate. Default policy requires both. */
export function isPlayable(item: Release, allowDraftBeta = false) {
  return (
    item.status === "playable" &&
    (item.editorialStatus === "reviewed" || allowDraftBeta)
  );
}
export const isVisible = (item: Release) => item.status !== "unavailable";
export const isComingSoon = (item: Release) =>
  [
    "planned",
    "coming_soon",
    "authored",
    "source_grounded",
    "reviewed",
  ].includes(item.status);
