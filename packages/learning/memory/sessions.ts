import type { LearningState, PersonalLearningProfile } from "../model";
import { canAccessPublishedContent } from "../governance/public";
import { lessons } from "../curriculum";
import { resolveLesson } from "../variants";
import { lessonPlan } from "../interactions/plan";
import {
  interactionSchema,
  type LessonInteraction,
  type Depth,
} from "../interactions/schema";
import { signalSchema, type InteractionSignal } from "../interactions/engine";
import { reviewConfig, getReviewPriority, timestamp, utcDay } from "./engine";
import { aggregateEvidence, migrateMemory, projectMemoryQueue } from "./state";
import type { ReviewSession } from "./schema";
type Candidate = { lessonId: string; activity: LessonInteraction };
const catalogs = new Map<Depth, Map<string, Candidate[]>>();
/** Cached authored activities; no LLM, generated claims, or stripped source context. */
export function reviewCatalog(depth: Depth) {
  const cached = catalogs.get(depth);
  if (cached) return cached;
  const catalog = new Map<string, Candidate[]>();
  for (const lesson of lessons) {
    if (!canAccessPublishedContent(lesson.id)) continue;
    const resolved = resolveLesson(lesson.id, {
      contentDepth: depth,
      newToTerminology: true,
    });
    if (!resolved) continue;
    for (const step of lessonPlan(resolved, depth)) {
      if (
        step.type !== "interaction" ||
        !step.activity.reviewEligible ||
        step.activity.type === "reveal"
      )
        continue;
      const parsed = interactionSchema.safeParse(step.activity);
      if (!parsed.success) continue;
      for (const id of parsed.data.conceptIds)
        catalog.set(id, [
          ...(catalog.get(id) ?? []),
          {
            lessonId: lesson.id,
            activity: { ...parsed.data, essential: false, required: true },
          },
        ]);
    }
  }
  catalogs.set(depth, catalog);
  return catalog;
}
export function remainingReviewBudget(
  state: LearningState,
  now: Date,
  budget = reviewConfig.dailyBudget,
) {
  const reviewed = new Set(
    state.reviewHistory
      .filter((r) => utcDay(r.at) === utcDay(now))
      .map((r) => r.conceptId),
  );
  return Math.max(
    0,
    Math.min(reviewConfig.maxItemsPerSession, budget) - reviewed.size,
  );
}
export function selectReviewConcepts(
  state: LearningState,
  now: Date,
  options: {
    budget?: number;
    prerequisiteIds?: string[];
    conceptId?: string;
  } = {},
) {
  if (state.activeReview && !state.activeReview.completedAt) {
    const memory = migrateMemory(state).conceptMemory;
    return state.activeReview.items
      .filter(
        (item) =>
          !state.activeReview!.results[item.conceptId] &&
          memory[item.conceptId],
      )
      .map((item) => ({
        memory: memory[item.conceptId],
        reason: item.reason,
        score: 0,
      }));
  }
  const left = remainingReviewBudget(state, now, options.budget);
  if (!left) return [];
  const reviewed = new Set(
    state.reviewHistory
      .filter((r) => utcDay(r.at) === utcDay(now))
      .map((r) => r.conceptId),
  );
  const memory = migrateMemory(state).conceptMemory;
  return Object.values(memory)
    .filter(
      (m) =>
        !reviewed.has(m.conceptId) &&
        (options.conceptId
          ? m.conceptId === options.conceptId
          : timestamp(m.nextReviewAt) <= timestamp(now)),
    )
    .map((m) => ({
      memory: m,
      ...getReviewPriority(m, now, options.prerequisiteIds),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.memory.nextReviewAt.localeCompare(b.memory.nextReviewAt) ||
        a.memory.conceptId.localeCompare(b.memory.conceptId),
    )
    .slice(0, left);
}
export function buildReviewSession(
  state: LearningState,
  profile: Pick<PersonalLearningProfile, "contentDepth">,
  now: Date,
  options: {
    budget?: number;
    prerequisiteIds?: string[];
    conceptId?: string;
  } = {},
): ReviewSession {
  if (state.activeReview && !state.activeReview.completedAt)
    return state.activeReview;
  const catalog = reviewCatalog(profile.contentDepth);
  const items: ReviewSession["items"] = [];
  const covered = new Set<string>();
  const usedActivities = new Set<string>();
  for (const choice of selectReviewConcepts(state, now, options)) {
    const m = choice.memory;
    if (covered.has(m.conceptId)) continue;
    const candidates = [...(catalog.get(m.conceptId) ?? [])].filter(
      (c) =>
        m.sourceLessonIds.includes(c.lessonId) ||
        Boolean(state.completedLessons[c.lessonId]),
    );
    // For queue-only legacy users, restrict to a lesson explicitly teaching the queued term.
    if (!candidates.length)
      candidates.push(
        ...(catalog.get(m.conceptId) ?? []).filter(
          (c) =>
            lessons.find((l) => l.id === c.lessonId)?.term.id === m.conceptId,
        ),
      );
    const rank = (a: LessonInteraction) => {
      const misconception =
        "options" in a &&
        a.options.some(
          (o) =>
            o.misconceptionId && (m.misconceptions[o.misconceptionId] ?? 0) > 0,
        );
      return (
        Number(m.struggle > 0 && misconception) * 100 -
        Number(usedActivities.has(a.id)) * 50 +
        Number(a.type !== m.lastInteractionType) * 10 +
        Number(a.type !== "shortRecall") * 5
      );
    };
    candidates.sort(
      (a, b) =>
        rank(b.activity) - rank(a.activity) ||
        a.activity.id.localeCompare(b.activity.id),
    );
    const selected = candidates[0];
    if (!selected) continue;
    // A multi-concept activity is attributed to its selected target only; other concepts are not silently reviewed.
    items.push({
      conceptId: m.conceptId,
      lessonId: selected.lessonId,
      reason: choice.reason,
      activity: {
        ...selected.activity,
        conceptIds: [m.conceptId],
        primaryConceptId: m.conceptId,
        supportingConceptIds: [],
      },
    });
    covered.add(m.conceptId);
    usedActivities.add(selected.activity.id);
  }
  return {
    id: `review:${now.toISOString()}:${state.reviewSessions.length}`,
    startedAt: now.toISOString(),
    items,
    results: {},
  };
}
export function startReview(
  state: LearningState,
  profile: Pick<PersonalLearningProfile, "contentDepth">,
  now = new Date(),
  options: { conceptId?: string; prerequisiteIds?: string[] } = {},
) {
  state = migrateMemory(state);
  const session = buildReviewSession(state, profile, now, options);
  return { ...state, activeReview: session.items.length ? session : null };
}
export function completeReviewItem(
  state: LearningState,
  sessionId: string,
  conceptId: string,
  raw: InteractionSignal,
): LearningState {
  const session = state.activeReview;
  if (
    !session ||
    session.id !== sessionId ||
    session.completedAt ||
    session.results[conceptId]
  )
    return state;
  const item = session.items.find((i) => i.conceptId === conceptId);
  if (!item) return state;
  const s = signalSchema.parse(raw);
  if (
    s.interactionId !== item.activity.id ||
    s.lessonId !== item.lessonId ||
    s.depth !== item.activity.depth ||
    s.conceptIds.length !== 1 ||
    s.conceptIds[0] !== conceptId
  )
    throw new Error("Review evidence does not match the saved activity");
  const at = new Date(
    Math.max(timestamp(s.completedAt), timestamp(session.startedAt)),
  ).toISOString();
  const signal = { ...s, completedAt: at };
  let next = aggregateEvidence(
    migrateMemory(state),
    signal,
    true,
    `${session.id}:${conceptId}`,
  );
  const results = { ...session.results, [conceptId]: signal };
  const completed = session.items.every((i) => results[i.conceptId]);
  const updated = {
    ...session,
    results,
    ...(completed ? { completedAt: at } : {}),
  };
  const m = next.conceptMemory[conceptId];
  const confidence = signal.struggled
    ? "revisit"
    : signal.correct === true
      ? "comfortable"
      : "mostly";
  next = {
    ...next,
    activeReview: updated,
    reviewSessions: completed
      ? [...next.reviewSessions, updated]
      : next.reviewSessions,
    interactionHistory: [...next.interactionHistory, signal],
    reviewHistory: [...next.reviewHistory, { conceptId, at, confidence }],
    learningDays: [...new Set([...next.learningDays, utcDay(at)])],
    weakConcepts:
      m.struggle > 0
        ? [...new Set([...next.weakConcepts, conceptId])]
        : next.weakConcepts.filter((id) => id !== conceptId),
    conceptMastery: {
      ...next.conceptMastery,
      [conceptId]: {
        reviews: (next.conceptMastery[conceptId]?.reviews ?? 0) + 1,
        confidence,
      },
    },
  };
  return projectMemoryQueue(next);
}
export function reviewSummary(session: ReviewSession) {
  const outcomes = Object.values(session.results);
  return {
    completed: outcomes.length,
    returningSooner: outcomes.filter((s) => s.struggled || s.correct === false)
      .length,
    reinforced: outcomes.filter((s) => !s.struggled && s.correct !== false)
      .length,
  };
}
