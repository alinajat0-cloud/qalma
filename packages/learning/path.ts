import { journeys, lessons } from "./curriculum";
import type { LearningState, PersonalLearningProfile } from "./model";
import { stageGroups } from "./lesson-flow";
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
  const interested = journeys
    .filter((j) => profile.interests.includes(j.subject))
    .map((j) => j.id);
  const fallback = profile.newToTerminology
    ? ["foundations", "character", "hadith", "schools"]
    : profile.contentDepth === "deeper"
      ? ["hadith", "schools", "foundations", "character"]
      : ["character", "foundations", "hadith", "schools"];
  const order = [
    ...new Set([
      profile.primaryJourney,
      ...interested,
      ...profile.activeJourneys,
      ...fallback,
    ]),
  ].filter((id) => journeys.some((j) => j.id === id));
  const orderedLessons = order.flatMap((id) =>
    lessons.filter((l) => l.journey === id),
  );
  const active =
    state.activeLesson && !state.completedLessons[state.activeLesson.lessonId]
      ? lessons.find((l) => l.id === state.activeLesson!.lessonId)
      : undefined;
  const nextLesson =
    active ?? orderedLessons.find((l) => !state.completedLessons[l.id]) ?? null;
  const stages: PathStage[] = order.flatMap((journeyId) => {
    const j = journeys.find((j) => j.id === journeyId)!;
    return stageGroups(lessons.filter((l) => l.journey === journeyId)).map(
      (rows, index) => {
        const done = rows.filter((l) => state.completedLessons[l.id]).length;
        const nodes: PathNode[] = rows.map((l) => {
          const previous =
            orderedLessons[
              orderedLessons.findIndex((row) => row.id === l.id) - 1
            ];
          const completed = !!state.completedLessons[l.id];
          return {
            id: l.id,
            kind: "lesson",
            title: l.title,
            lessonId: l.id,
            prerequisites: previous ? [previous.id] : [],
            state: completed
              ? "completed"
              : l.id === nextLesson?.id
                ? "current"
                : !previous || state.completedLessons[previous.id]
                  ? "available"
                  : "locked",
          };
        });
        const concepts = rows.flatMap((l) => l.conceptIds);
        const due = state.reviewQueue.find(
          (q) =>
            concepts.includes(q.conceptId) &&
            Date.parse(q.due) <= now.getTime(),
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
          id: `${journeyId}-${index}`,
          title:
            index === 0
              ? `Enter ${j.subject}`
              : `Make new connections · ${index + 1}`,
          journeyId,
          nodes,
          done,
          total: rows.length,
          complete: done === rows.length,
        };
      },
    );
  });
  const day = (date: Date) =>
    `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const reviewedToday = new Set(
    state.reviewHistory
      .filter((r) => day(new Date(r.at)) === day(now))
      .map((r) => r.conceptId),
  );
  const dueNow =
    reviewedToday.size < 2
      ? state.reviewQueue.find(
          (q) =>
            Date.parse(q.due) <= now.getTime() &&
            !reviewedToday.has(q.conceptId),
        )
      : undefined;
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
    complete: !nextLesson,
    branches: journeys.filter((j) => j.id !== nextLesson?.journey),
    reason: active
      ? "Your saved place comes first."
      : `Starting with ${journeys.find((j) => j.id === order[0])?.subject ?? "your interests"}, then connecting related ideas.`,
    depth: profile.contentDepth,
  };
}
