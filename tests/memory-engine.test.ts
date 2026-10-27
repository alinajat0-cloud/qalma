import { describe, it, expect } from "vitest";
import {
  emptyState,
  stateSchema,
  completeLesson,
} from "../packages/learning/model";
import { recordInteraction } from "../packages/learning/interactions/state";
import type { InteractionSignal } from "../packages/learning/interactions/engine";
import {
  DAY,
  applyInteractionEvidence,
  applyReviewEvidence,
  calculateConceptStrength,
  getConceptMemoryState,
  newMemory,
  getReviewPriority,
} from "../packages/learning/memory/engine";
import {
  migrateMemory,
  encounterConcepts,
} from "../packages/learning/memory/state";
import {
  buildReviewSession,
  completeReviewItem,
  startReview,
  selectReviewConcepts,
} from "../packages/learning/memory/sessions";
import {
  getLearningProgressSummary,
  getLessonMemorySummary,
  learningConsistency,
} from "../packages/learning/memory/progress";
const at = "2026-10-01T12:00:00.000Z";
const later = (days: number) =>
  new Date(Date.parse(at) + days * DAY).toISOString();
const signal = (patch: Partial<InteractionSignal> = {}): InteractionSignal => ({
  lessonId: "hadith-hadith",
  interactionId: "test",
  conceptIds: ["hadith"],
  depth: "foundation",
  interactionType: "matching",
  correct: true,
  understanding: "acceptable",
  attempts: 1,
  responseTime: 100,
  struggled: false,
  reviewEligible: true,
  misconceptionIds: [],
  completedAt: at,
  ...patch,
});
describe("concept memory", () => {
  it("creates neutral exposure without fabricated success", () => {
    const s = encounterConcepts(emptyState, "hadith-hadith", ["hadith"], at);
    expect(s.conceptMemory.hadith.exposureCount).toBe(1);
    expect(s.conceptMemory.hadith.strength).toBe(0);
    expect(encounterConcepts(s, "hadith-hadith", ["hadith"], at)).toBe(s);
  });
  it("records positive objective evidence", () => {
    const m = applyInteractionEvidence(undefined, signal(), "hadith");
    expect(m.strength).toBe(11);
    expect(m.successfulEvidenceCount).toBe(1);
  });
  it.each(["reveal"])("%s is neutral", (type) => {
    expect(
      applyInteractionEvidence(
        undefined,
        signal({ interactionType: type, correct: null }),
        "hadith",
      ).strength,
    ).toBe(0);
  });
  it.each([
    { correct: false },
    { attempts: 2 },
    { understanding: "incomplete" as const, correct: null },
  ])("recognises struggle %j", (patch) => {
    const m = applyInteractionEvidence(undefined, signal(patch), "hadith");
    expect(m.struggleCount).toBe(1);
    expect(m.strength).toBe(0);
  });
  it("weights reconstruction above choice and self-report", () => {
    const strength = (interactionType: string) =>
      applyInteractionEvidence(undefined, signal({ interactionType }), "hadith")
        .strength;
    expect(strength("sequence")).toBeGreaterThan(strength("singleChoice"));
    expect(strength("shortRecall")).toBeLessThan(strength("matching"));
  });
  it("counts explicit misconception recurrence", () => {
    let m = applyInteractionEvidence(
      undefined,
      signal({ correct: false, misconceptionIds: ["authored-id"] }),
      "hadith",
    );
    m = applyInteractionEvidence(
      m,
      signal({
        correct: false,
        misconceptionIds: ["authored-id"],
        completedAt: later(1),
      }),
      "hadith",
    );
    expect(m.misconceptions["authored-id"]).toBe(2);
    expect(getReviewPriority(m, new Date(later(2))).reason).toBe(
      "recurring misconception",
    );
  });
  it("does not treat self-assessment as objective mastery", () => {
    let m = newMemory("hadith", at);
    for (let i = 0; i < 30; i++)
      m = applyReviewEvidence(
        m,
        signal({
          interactionType: "shortRecall",
          correct: null,
          understanding: "strong",
          completedAt: later(i),
        }),
        "hadith",
      );
    expect(getConceptMemoryState(m, later(30)).band).not.toBe("strong");
  });
  it("requires spaced objective successes for strong familiarity", () => {
    let m = newMemory("hadith", at);
    for (let i = 0; i < 9; i++)
      m = applyReviewEvidence(
        m,
        signal({ interactionType: "sequence", completedAt: later(i) }),
        "hadith",
      );
    expect(getConceptMemoryState(m, later(9)).band).toBe("strong");
    expect(calculateConceptStrength(m, later(12))).toBeGreaterThan(
      m.strength * 0.9,
    );
    expect(calculateConceptStrength(m, later(400))).toBeLessThan(m.strength);
  });
  it("recovers from struggle", () => {
    const m = applyInteractionEvidence(
      undefined,
      signal({ correct: false }),
      "hadith",
    );
    expect(
      applyReviewEvidence(m, signal({ completedAt: later(1) }), "hadith")
        .struggle,
    ).toBe(0);
  });
  it("shares memory across lessons and depths", () => {
    let s = recordInteraction(emptyState, signal());
    s = recordInteraction(
      s,
      signal({ lessonId: "other", depth: "deeper", completedAt: later(1) }),
    );
    expect(Object.keys(s.conceptMemory)).toEqual(["hadith"]);
    expect(s.conceptMemory.hadith.sourceLessonIds).toEqual([
      "hadith-hadith",
      "other",
    ]);
    expect(s.interactionHistory[1].depth).toBe("deeper");
  });
  it("rejects duplicate evidence and does not store responses", () => {
    const s = recordInteraction(emptyState, signal());
    expect(recordInteraction(s, signal())).toBe(s);
    expect(() =>
      recordInteraction(s, {
        ...signal(),
        text: "private",
      } as InteractionSignal),
    ).toThrow();
    expect(JSON.stringify(s)).not.toContain('"text"');
  });
  it("never increases strength when clock moves backwards", () => {
    const m = applyInteractionEvidence(undefined, signal(), "hadith");
    expect(calculateConceptStrength(m, later(-2))).toBe(m.strength);
    expect(
      applyInteractionEvidence(m, signal({ completedAt: later(-2) }), "hadith")
        .updatedAt,
    ).toBe(at);
  });
});
describe("scheduling", () => {
  it("starts with a one-day reinforcement", () =>
    expect(
      applyInteractionEvidence(undefined, signal(), "hadith").nextReviewAt,
    ).toBe(later(1)));
  it("widens spacing after successful reviews", () => {
    let m = applyReviewEvidence(undefined, signal(), "hadith");
    expect(m.nextReviewAt).toBe(later(3));
    m = applyReviewEvidence(m, signal({ completedAt: later(3) }), "hadith");
    expect(m.nextReviewAt).toBe(later(10));
  });
  it("brings struggled review back sooner", () => {
    const m = applyReviewEvidence(
      undefined,
      signal({ correct: false, struggled: true }),
      "hadith",
    );
    expect(m.nextReviewAt).toBe(later(1));
  });
  it("uses elapsed UTC time across DST boundaries", () => {
    const m = applyInteractionEvidence(
      undefined,
      signal({ completedAt: "2026-10-25T00:30:00.000Z" }),
      "hadith",
    );
    expect(m.nextReviewAt).toBe("2026-10-26T00:30:00.000Z");
  });
  it("bounds long-absence backlog and prioritises struggle", () => {
    const s = {
      ...emptyState,
      memoryVersion: 1 as const,
      conceptMemory: Object.fromEntries(
        Array.from({ length: 50 }, (_, i) => [
          String(i),
          newMemory(String(i), at),
        ]),
      ),
    };
    s.conceptMemory["49"].struggle = 2;
    const selected = selectReviewConcepts(s, new Date(later(100)));
    expect(selected).toHaveLength(5);
    expect(selected[0].memory.conceptId).toBe("49");
    expect(selectReviewConcepts(s, new Date(later(100)))).toEqual(selected);
  });
});
describe("persistent finite sessions", () => {
  const ready = () =>
    encounterConcepts(emptyState, "hadith-hadith", ["hadith"], at);
  it("uses authored activities and source IDs", () => {
    const s = buildReviewSession(
      ready(),
      { contentDepth: "foundation" },
      new Date(later(2)),
    );
    expect(s.items).toHaveLength(1);
    expect(s.items[0].activity.sourceIds.length).toBeGreaterThan(0);
    expect(s.items[0].activity.essential).toBe(false);
  });
  it("resumes exact items after JSON persistence without reshuffling", () => {
    const state = startReview(
      ready(),
      { contentDepth: "foundation" },
      new Date(later(2)),
    );
    const restored = stateSchema.parse(JSON.parse(JSON.stringify(state)));
    expect(
      buildReviewSession(
        restored,
        { contentDepth: "deeper" },
        new Date(later(3)),
      ),
    ).toEqual(state.activeReview);
  });
  it("finishes an incorrect review without retries and is idempotent", () => {
    let s = startReview(
      ready(),
      { contentDepth: "foundation" },
      new Date(later(2)),
    );
    const session = s.activeReview!,
      item = session.items[0];
    const response = signal({
      interactionId: item.activity.id,
      interactionType: item.activity.type,
      correct: false,
      struggled: true,
      completedAt: later(2),
    });
    s = completeReviewItem(s, session.id, "hadith", response);
    expect(s.activeReview!.completedAt).toBe(later(2));
    expect(s.reviewHistory).toHaveLength(1);
    expect(completeReviewItem(s, session.id, "hadith", response)).toBe(s);
    expect(
      buildReviewSession(s, { contentDepth: "foundation" }, new Date(later(2)))
        .items,
    ).toHaveLength(0);
  });
  it("rejects evidence for a different saved item", () => {
    const s = startReview(
      ready(),
      { contentDepth: "foundation" },
      new Date(later(2)),
    );
    expect(() =>
      completeReviewItem(s, s.activeReview!.id, "hadith", signal()),
    ).toThrow();
  });
});
describe("migration and progress", () => {
  it("preserves Stage 1 progress and replays history once", () => {
    const original = {
      ...emptyState,
      interactionHistory: [signal()],
      completedLessons: { "hadith-hadith": at },
      savedItems: ["hadith-hadith"],
    };
    const s = migrateMemory(stateSchema.parse(original));
    expect(s.completedLessons).toEqual(original.completedLessons);
    expect(s.savedItems).toEqual(original.savedItems);
    expect(s.conceptMemory.hadith.exposureCount).toBe(1);
    expect(migrateMemory(s)).toBe(s);
  });
  it("preserves queue-only legacy concepts without fabricated success", () => {
    const s = migrateMemory({
      ...emptyState,
      reviewQueue: [{ conceptId: "hadith", due: later(1), interval: 1 }],
    });
    expect(s.conceptMemory.hadith.nextReviewAt).toBe(later(1));
    expect(s.conceptMemory.hadith.successfulEvidenceCount).toBe(0);
  });
  it("never revokes lesson completion when memory decays", () => {
    const s = encounterConcepts(
      completeLesson(
        emptyState,
        "hadith-hadith",
        "hadith",
        "hadith",
        new Date(at),
      ),
      "hadith-hadith",
      ["hadith"],
      at,
    );
    expect(
      getLessonMemorySummary(s, "hadith-hadith", new Date(later(1000)))
        .completed,
    ).toBe(true);
    expect(getLearningProgressSummary(s).lessonsCompleted).toBe(1);
  });
  it("tracks learning consistency without piety or scores", () => {
    const s = {
      ...emptyState,
      completedLessons: { a: at, b: later(1), c: later(2) },
    };
    expect(
      learningConsistency(s, new Date(later(3))).currentLearningStreak,
    ).toBe(3);
    expect(
      learningConsistency(s, new Date(later(5))).currentLearningStreak,
    ).toBe(0);
    expect(
      learningConsistency(s, new Date(later(5))).longestLearningStreak,
    ).toBe(3);
  });
});

describe("session budget and variation regressions", () => {
  it("preserves partial results and remaining order across a day boundary", () => {
    const state = encounterConcepts(
      emptyState,
      "hadith-hadith",
      ["hadith", "isnad", "matn"],
      at,
    );
    let s = startReview(
      state,
      { contentDepth: "foundation" },
      new Date(later(2)),
    );
    const session = s.activeReview!,
      item = session.items[0];
    s = completeReviewItem(
      s,
      session.id,
      item.conceptId,
      signal({
        lessonId: item.lessonId,
        conceptIds: [item.conceptId],
        interactionId: item.activity.id,
        interactionType: item.activity.type,
        completedAt: later(2),
      }),
    );
    const restored = stateSchema.parse(JSON.parse(JSON.stringify(s)));
    expect(
      buildReviewSession(
        restored,
        { contentDepth: "deeper" },
        new Date(later(3)),
      ),
    ).toEqual(s.activeReview);
    expect(
      selectReviewConcepts(restored, new Date(later(3))).map(
        (x) => x.memory.conceptId,
      ),
    ).toEqual(session.items.slice(1).map((x) => x.conceptId));
    expect(restored.reviewHistory).toHaveLength(1);
  });
  it("uses available activity variety within a session", () => {
    const state = encounterConcepts(
      emptyState,
      "hadith-hadith",
      ["hadith", "isnad", "matn"],
      at,
    );
    const session = buildReviewSession(
      state,
      { contentDepth: "foundation" },
      new Date(later(2)),
    );
    expect(
      new Set(session.items.map((i) => i.activity.id)).size,
    ).toBeGreaterThan(1);
  });
  it("stops selection after the daily budget even with more due concepts", () => {
    const state = {
      ...emptyState,
      reviewQueue: [{ conceptId: "hadith", due: at, interval: 1 }],
      reviewHistory: Array.from({ length: 5 }, (_, i) => ({
        conceptId: String(i),
        at: later(2),
        confidence: "comfortable" as const,
      })),
    };
    expect(selectReviewConcepts(state, new Date(later(2)))).toEqual([]);
  });
  it("prioritises explicitly supplied prerequisite concepts", () => {
    const state = {
      ...emptyState,
      memoryVersion: 1 as const,
      conceptMemory: { a: newMemory("a", at), b: newMemory("b", at) },
    };
    expect(
      selectReviewConcepts(state, new Date(later(2)), {
        prerequisiteIds: ["b"],
      })[0].memory.conceptId,
    ).toBe("b");
  });
});
