import { getPublishedTrust } from "../governance/public";
import { selectReviewConcepts } from "../memory/sessions";
import { curriculumIndex } from "../graph";
import { lessons } from "../curriculum";
import { glossary } from "../glossary";
import { getConceptMemoryState } from "../memory/engine";
import { getJourneySummary } from "./discovery";
import type { PersonalLearningProfile, LearningState } from "../model";
export function getLibraryModel(
  profile: PersonalLearningProfile | null,
  state: LearningState,
  now: Date,
  journeyId?: string,
  ready = true,
  index = curriculumIndex,
) {
  if (!ready)
    return {
      loading: true,
      inProgress: [],
      completed: [],
      readyToReview: [],
      recentlyStrengthened: [],
      saved: [],
      journeys: [],
      inProgressJourneys: [],
      completedJourneys: [],
      empty: { inProgress: "", completed: "", saved: "", review: "" },
    };
  const owned = new Set([
    ...Object.keys(state.completedLessons),
    ...state.savedItems,
    ...(state.activeLesson ? [state.activeLesson.lessonId] : []),
  ]);
  const rows = lessons
    .filter((l) => owned.has(l.id) && (!journeyId || l.journey === journeyId))
    .map((l) => ({
      id: l.id,
      title: l.title,
      journeyId: l.journey,
      completed: !!state.completedLessons[l.id],
      trust: getPublishedTrust(l.id)?.summary,
      playable: index.released(l.id),
    }));
  const recent = new Set(
    [...state.reviewHistory]
      .sort((a, b) => b.at.localeCompare(a.at))
      .map((r) => r.conceptId)
      .slice(0, 20),
  );
  const concepts = Object.values(state.conceptMemory)
    .filter(
      (m) =>
        !journeyId ||
        m.sourceLessonIds.some(
          (id) => index.getCurriculumAncestors(id).journey?.id === journeyId,
        ),
    )
    .map((m) => {
      const memory = getConceptMemoryState(m, now);
      return {
        id: m.conceptId,
        title: glossary.find((t) => t.id === m.conceptId)?.title ?? m.conceptId,
        label: memory.readyToRevisit
          ? "Ready to revisit"
          : (
              {
                new: "New",
                developing: "Developing",
                familiar: "Familiar",
                strong: "Strong",
              } as const
            )[memory.band],
        due: memory.readyToRevisit,
        recent: recent.has(m.conceptId),
        reviewable:
          selectReviewConcepts(state, now, { conceptId: m.conceptId }).length >
            0 &&
          index.data.lessons.some(
            (l) =>
              l.primaryConceptIds.includes(m.conceptId) && index.released(l.id),
          ),
      };
    });
  const journeyIds = [
    ...new Set([
      ...(profile?.activeJourneys ?? []),
      ...lessons.filter((l) => owned.has(l.id)).map((l) => l.journey),
    ]),
  ];
  const journeySummaries = journeyIds
    .map((id) => getJourneySummary(id, state, now))
    .filter((j) => j !== null);
  return {
    loading: false,
    inProgress: rows.filter(
      (l) => l.id === state.activeLesson?.lessonId && !l.completed,
    ),
    completed: rows.filter((l) => l.completed),
    saved: rows.filter((l) => state.savedItems.includes(l.id)),
    readyToReview: concepts.filter((c) => c.due),
    recentlyStrengthened: concepts
      .filter((c) => c.recent && !c.due)
      .slice(0, 8),
    journeys: journeySummaries,
    inProgressJourneys: journeySummaries.filter(
      (j) =>
        !j.complete && j.completed > 0 && (!journeyId || j.id === journeyId),
    ),
    completedJourneys: journeySummaries.filter(
      (j) => j.complete && (!journeyId || j.id === journeyId),
    ),
    empty: {
      inProgress: "Your unfinished lesson will be waiting here.",
      completed: "Lessons you complete will appear here, ready to revisit.",
      saved: "Save a lesson while learning to keep it here.",
      review: "No ideas are ready to revisit. Your learning can settle.",
    },
  };
}
