import { lessons } from "../curriculum";
import type { LearningState } from "../model";
import { signalSchema, type InteractionSignal } from "../interactions/engine";
import { applyInteractionEvidence, newMemory, timestamp, DAY } from "./engine";
export function evidenceId(s: InteractionSignal) {
  return JSON.stringify([
    s.lessonId,
    s.interactionId,
    s.depth,
    s.completedAt,
    s.attempts,
  ]);
}
/** Replay once on upgrade. Never reinterpret legacy self-ratings as objective success. */
export function migrateMemory(state: LearningState): LearningState {
  if (state.memoryVersion === 1) return state;
  let next = {
    ...state,
    memoryVersion: 1 as const,
    conceptMemory: { ...state.conceptMemory },
    memoryEvidenceIds: { ...state.memoryEvidenceIds },
  };
  for (const signal of [...state.interactionHistory].sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt),
  ))
    next = aggregateEvidence(next, signal);
  for (const row of state.reviewQueue) {
    if (next.conceptMemory[row.conceptId]) continue;
    // Legacy queue has no exposure timestamp: retain due date without inventing retrieval success.
    const due = Number.isFinite(Date.parse(row.due))
      ? row.due
      : "1970-01-02T00:00:00.000Z";
    const first = new Date(
      timestamp(due) - Math.max(1, row.interval) * DAY,
    ).toISOString();
    next.conceptMemory[row.conceptId] = {
      ...newMemory(row.conceptId, first),
      exposureCount: 1,
      nextReviewAt: due,
      struggle: state.weakConcepts.includes(row.conceptId) ? 1 : 0,
    };
  }
  for (const r of state.reviewHistory) {
    if (!Number.isFinite(Date.parse(r.at))) continue;
    const signal: InteractionSignal = {
      lessonId: "legacy-review",
      interactionId: `legacy:${r.conceptId}`,
      conceptIds: [r.conceptId],
      interactionType: "shortRecall",
      depth: "foundation",
      correct: null,
      understanding: r.confidence === "revisit" ? "incomplete" : "acceptable",
      attempts: 1,
      responseTime: 0,
      struggled: r.confidence === "revisit",
      reviewEligible: true,
      misconceptionIds: [],
      completedAt: r.at,
    };
    next = aggregateEvidence(next, signal, true);
  }
  for (const row of state.reviewQueue) {
    if (
      next.conceptMemory[row.conceptId] &&
      Number.isFinite(Date.parse(row.due))
    )
      next.conceptMemory[row.conceptId] = {
        ...next.conceptMemory[row.conceptId],
        nextReviewAt: new Date(row.due).toISOString(),
      };
  }
  for (const lesson of lessons) {
    const at = state.completedLessons[lesson.id];
    if (!at || !Number.isFinite(Date.parse(at))) continue;
    for (const id of lesson.conceptIds) {
      const m = next.conceptMemory[id] ?? {
        ...newMemory(id, at),
        exposureCount: 1,
      };
      next.conceptMemory[id] = {
        ...m,
        firstSeenAt: new Date(
          Math.min(timestamp(m.firstSeenAt), timestamp(at)),
        ).toISOString(),
        sourceLessonIds: [...new Set([...m.sourceLessonIds, lesson.id])],
      };
    }
    next.memoryEvidenceIds[`exposure:${lesson.id}`] = true;
  }
  return next;
}
export function aggregateEvidence<T extends LearningState>(
  state: T,
  raw: InteractionSignal,
  reviewed = false,
  key?: string,
): T {
  const s = signalSchema.parse(raw),
    id = key ?? evidenceId(s);
  if (state.memoryEvidenceIds[id]) return state;
  const conceptMemory = { ...state.conceptMemory };
  for (const conceptId of new Set(s.conceptIds))
    conceptMemory[conceptId] = applyInteractionEvidence(
      conceptMemory[conceptId],
      s,
      conceptId,
      reviewed,
    );
  return {
    ...state,
    conceptMemory,
    memoryEvidenceIds: { ...state.memoryEvidenceIds, [id]: true },
  };
}
/** Existing queue is a compatibility projection, not a second scheduler. */
export function projectMemoryQueue(state: LearningState): LearningState {
  const existing = new Map(state.reviewQueue.map((q) => [q.conceptId, q]));
  for (const m of Object.values(state.conceptMemory)) {
    existing.set(m.conceptId, {
      ...existing.get(m.conceptId),
      conceptId: m.conceptId,
      due: m.nextReviewAt,
      interval: Math.max(
        0,
        (timestamp(m.nextReviewAt) - timestamp(m.updatedAt)) / DAY,
      ),
    });
  }
  return { ...state, reviewQueue: [...existing.values()] };
}
export function encounterConcepts(
  state: LearningState,
  lessonId: string,
  conceptIds: string[],
  at: string,
): LearningState {
  let next = migrateMemory(state);
  const id = `exposure:${lessonId}`;
  if (next.memoryEvidenceIds[id]) return next;
  const conceptMemory = { ...next.conceptMemory };
  for (const conceptId of conceptIds) {
    const m = conceptMemory[conceptId] ?? newMemory(conceptId, at, lessonId);
    conceptMemory[conceptId] = {
      ...m,
      exposureCount: m.exposureCount + 1,
      lastSeenAt: new Date(
        Math.max(timestamp(at), timestamp(m.lastSeenAt)),
      ).toISOString(),
      sourceLessonIds: [...new Set([...m.sourceLessonIds, lessonId])],
    };
  }
  next = {
    ...next,
    conceptMemory,
    memoryEvidenceIds: { ...next.memoryEvidenceIds, [id]: true },
  };
  return projectMemoryQueue(next);
}
