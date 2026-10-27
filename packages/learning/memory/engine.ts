import type { InteractionSignal } from "../interactions/engine";
import type { ConceptMemory } from "./schema";
export const reviewConfig = {
  dailyBudget: 5,
  maxItemsPerSession: 7,
  initialDays: 1,
  struggleDays: 1,
  intervals: [3, 7, 14, 30, 60, 90],
  familiar: 35,
  strong: 65,
  decayDays: 35,
  successHistoryDecayBonus: 8,
  strugglePenalty: 12,
  overdueBoost: 20,
  struggleBoost: 15,
  misconceptionBoost: 20,
  prerequisiteBoost: 30,
  weights: {
    reveal: 0,
    singleChoice: 7,
    multiChoice: 10,
    bestSummary: 8,
    matching: 11,
    categorisation: 11,
    ordering: 14,
    sequence: 14,
    isnad: 14,
    comparison: 13,
    misconception: 13,
    diagramLabel: 10,
    sourceMatch: 12,
    conceptRelationship: 12,
    map: 10,
    shortRecall: 6,
  } as Record<string, number>,
};
export const DAY = 86400000;
export function timestamp(at: Date | string) {
  const value = new Date(at).getTime();
  if (!Number.isFinite(value)) throw new Error("Invalid learning timestamp");
  return value;
}
export function utcDay(at: Date | string) {
  return new Date(timestamp(at)).toISOString().slice(0, 10);
}
export function calculateConceptStrength(m: ConceptMemory, at: Date | string) {
  const elapsed = Math.max(0, timestamp(at) - timestamp(m.updatedAt)) / DAY;
  const halfLife =
    reviewConfig.decayDays +
    Math.min(20, m.successfulEvidenceCount) *
      reviewConfig.successHistoryDecayBonus;
  return m.strength * Math.pow(0.5, elapsed / halfLife);
}
export function getConceptMemoryState(m: ConceptMemory, at: Date | string) {
  const strength = calculateConceptStrength(m, at);
  const band: "new" | "developing" | "familiar" | "strong" =
    m.objectiveSuccesses >= 3 &&
    m.successfulDays.length >= 3 &&
    strength >= reviewConfig.strong
      ? "strong"
      : m.successfulDays.length >= 2 && strength >= reviewConfig.familiar
        ? "familiar"
        : m.successfulEvidenceCount || m.struggleCount
          ? "developing"
          : "new";
  return {
    band,
    readyToRevisit: timestamp(m.nextReviewAt) <= timestamp(at),
    needsReinforcement: m.struggle >= 1,
    strength,
  };
}
export function newMemory(
  conceptId: string,
  at: string,
  lessonId?: string,
): ConceptMemory {
  return {
    conceptId,
    firstSeenAt: at,
    lastSeenAt: at,
    exposureCount: 0,
    successfulEvidenceCount: 0,
    struggleCount: 0,
    strength: 0,
    struggle: 0,
    nextReviewAt: new Date(timestamp(at) + DAY).toISOString(),
    misconceptions: {},
    consecutiveSuccessfulReviews: 0,
    consecutiveStruggledReviews: 0,
    sourceLessonIds: lessonId ? [lessonId] : [],
    successfulDays: [],
    objectiveSuccesses: 0,
    updatedAt: at,
  };
}
export function calculateNextReview(
  m: ConceptMemory,
  at: string,
  struggled: boolean,
  reviewed: boolean,
) {
  const days = struggled
    ? reviewConfig.struggleDays
    : reviewed
      ? (reviewConfig.intervals[
          Math.min(
            m.consecutiveSuccessfulReviews - 1,
            reviewConfig.intervals.length - 1,
          )
        ] ?? reviewConfig.initialDays)
      : reviewConfig.initialDays;
  return new Date(timestamp(at) + days * DAY).toISOString();
}
/** One aggregate per stable concept; self-assessment remains weaker than objective retrieval. */
export function applyInteractionEvidence(
  old: ConceptMemory | undefined,
  signal: InteractionSignal,
  conceptId: string,
  reviewed = false,
) {
  const m = old ?? newMemory(conceptId, signal.completedAt, signal.lessonId);
  const at = new Date(
    Math.max(timestamp(signal.completedAt), timestamp(m.updatedAt)),
  ).toISOString();
  const neutral = signal.interactionType === "reveal";
  const struggled =
    !neutral &&
    (signal.struggled ||
      signal.attempts > 1 ||
      signal.correct === false ||
      ["incorrect", "incomplete"].includes(signal.understanding));
  const success =
    !neutral &&
    !struggled &&
    (signal.correct === true ||
      ["acceptable", "strong"].includes(signal.understanding));
  const sameDay = m.successfulDays.includes(utcDay(at));
  const weight = reviewConfig.weights[signal.interactionType] ?? 7;
  const gain = success
    ? weight * (reviewed ? 1.25 : 1) * (sameDay ? 0.2 : 1)
    : 0;
  const misconceptions = { ...m.misconceptions };
  for (const id of new Set(signal.misconceptionIds))
    misconceptions[id] = (misconceptions[id] ?? 0) + 1;
  const next: ConceptMemory = {
    ...m,
    lastSeenAt: at,
    updatedAt: at,
    exposureCount: m.exposureCount + 1,
    successfulEvidenceCount: m.successfulEvidenceCount + Number(success),
    objectiveSuccesses:
      m.objectiveSuccesses + Number(success && signal.correct === true),
    struggleCount: m.struggleCount + Number(struggled),
    struggle: Math.max(0, m.struggle + (struggled ? 1 : success ? -1 : 0)),
    strength: Math.max(
      0,
      Math.min(
        100,
        calculateConceptStrength(m, at) +
          gain -
          (struggled ? reviewConfig.strugglePenalty : 0),
      ),
    ),
    lastInteractionType: signal.interactionType,
    misconceptions,
    successfulDays: success
      ? [...new Set([...m.successfulDays, utcDay(at)])]
      : m.successfulDays,
    sourceLessonIds: [...new Set([...m.sourceLessonIds, signal.lessonId])],
    consecutiveSuccessfulReviews: reviewed
      ? success
        ? m.consecutiveSuccessfulReviews + 1
        : 0
      : m.consecutiveSuccessfulReviews,
    consecutiveStruggledReviews: reviewed
      ? struggled
        ? m.consecutiveStruggledReviews + 1
        : 0
      : m.consecutiveStruggledReviews,
    ...(reviewed ? { lastReviewedAt: at } : {}),
  };
  // Exposure and repeated lesson practice never postpone an already scheduled review.
  if (reviewed || struggled || !old)
    next.nextReviewAt = calculateNextReview(next, at, struggled, reviewed);
  if (struggled && old && !reviewed)
    next.nextReviewAt = new Date(
      Math.min(timestamp(old.nextReviewAt), timestamp(next.nextReviewAt)),
    ).toISOString();
  return next;
}
export const applyReviewEvidence = (
  m: ConceptMemory | undefined,
  s: InteractionSignal,
  id: string,
) => applyInteractionEvidence(m, s, id, true);
export function getReviewPriority(
  m: ConceptMemory,
  now: Date,
  prerequisiteIds: string[] = [],
) {
  const state = getConceptMemoryState(m, now);
  const overdue = Math.max(
    0,
    (timestamp(now) - timestamp(m.nextReviewAt)) / DAY,
  );
  const recurrence =
    Object.values(m.misconceptions).some((n) => n > 1) && m.struggle > 0;
  const prerequisite = prerequisiteIds.includes(m.conceptId);
  const reason = recurrence
    ? "recurring misconception"
    : m.struggle > 0
      ? "recent struggle"
      : prerequisite
        ? "prerequisite refresh"
        : overdue > 1
          ? "overdue"
          : "reinforcement";
  return {
    reason,
    score:
      Math.min(30, overdue) +
      (state.readyToRevisit ? reviewConfig.overdueBoost : 0) +
      Math.min(3, m.struggle) * reviewConfig.struggleBoost +
      Number(recurrence) * reviewConfig.misconceptionBoost +
      Number(prerequisite) * reviewConfig.prerequisiteBoost +
      (100 - state.strength) / 10,
  } as const;
}
