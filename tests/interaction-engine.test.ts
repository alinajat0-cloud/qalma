import { describe, expect, it } from "vitest";
import {
  interactionSchema,
  type LessonInteraction,
  type Depth,
} from "../packages/learning/interactions/schema";
import {
  evaluateInteraction,
  initialOrder,
  makeSignal,
  canAdvanceInteraction,
  type Response,
} from "../packages/learning/interactions/engine";
import {
  lessonPlan,
  planComplete,
  resumePlan,
} from "../packages/learning/interactions/plan";
import { recordInteraction } from "../packages/learning/interactions/state";
import {
  emptyState,
  stateSchema,
  profileSchema,
} from "../packages/learning/model";
import { lessons } from "../packages/learning/curriculum";
import { resolveLesson } from "../packages/learning/variants";
import { finishLesson, today, review } from "../packages/learning/services";
const base = {
  id: "test",
  conceptIds: ["isnad"],
  sourceIds: ["yaqeen-hadith"],
  prompt: "Test fixture",
  feedback: "Fixture explanation",
  depth: "foundation",
  required: true,
  reviewEligible: true,
  essential: false,
} as const;
function fixture(type: LessonInteraction["type"]): LessonInteraction {
  if (
    [
      "singleChoice",
      "multiChoice",
      "bestSummary",
      "misconception",
      "comparison",
    ].includes(type)
  )
    return interactionSchema.parse({
      ...base,
      type,
      options: [
        { id: "a", label: "A" },
        { id: "b", label: "B", misconceptionId: "fixture-misconception" },
      ],
      correctIds: ["a"],
    });
  if (
    [
      "matching",
      "categorisation",
      "diagramLabel",
      "sourceMatch",
      "conceptRelationship",
      "map",
    ].includes(type)
  )
    return interactionSchema.parse({
      ...base,
      type,
      items: [{ id: "a", label: "A", targetId: "x" }],
      targets: [
        { id: "x", label: "X" },
        { id: "y", label: "Y" },
      ],
    });
  if (["ordering", "sequence", "isnad"].includes(type))
    return interactionSchema.parse({
      ...base,
      type,
      items: [
        { id: "b", label: "B" },
        { id: "a", label: "A" },
      ],
      correctOrder: ["a", "b"],
      qualification: "Synthetic non-curriculum fixture",
    });
  if (type === "reveal")
    return interactionSchema.parse({
      ...base,
      type,
      items: [{ id: "a", label: "A", explanation: "Fixture" }],
    });
  return interactionSchema.parse({ ...base, type, reference: "Fixture" });
}
function correct(a: LessonInteraction): Response {
  if ("options" in a) return { selected: a.correctIds };
  if ("targets" in a)
    return {
      assignments: Object.fromEntries(a.items.map((i) => [i.id, i.targetId])),
    };
  if ("correctOrder" in a) return { order: a.correctOrder };
  if (a.type === "reveal") return { revealed: a.items.map((i) => i.id) };
  return { text: "Private original wording", understanding: "acceptable" };
}
const kinds = [
  "singleChoice",
  "multiChoice",
  "bestSummary",
  "misconception",
  "comparison",
  "matching",
  "categorisation",
  "diagramLabel",
  "sourceMatch",
  "conceptRelationship",
  "map",
  "ordering",
  "sequence",
  "isnad",
  "reveal",
  "shortRecall",
] as const;
describe.each(kinds)("%s", (type) => {
  it("validates, requires a complete response, records a completed attempt", () => {
    const a = fixture(type);
    expect(evaluateInteraction(a, {}).complete).toBe(false);
    const signal = makeSignal(
      a,
      "hadith-isnad",
      correct(a),
      1,
      0,
      new Date("2026-10-24T10:00:00Z"),
    )!;
    expect(canAdvanceInteraction(a, signal)).toBe(true);
    expect(signal.conceptIds).toEqual(["isnad"]);
    expect(signal.struggled).toBe(false);
    expect(JSON.stringify(signal)).not.toContain("Private original wording");
    expect(makeSignal(a, "lesson", correct(a), 2, 0)!.struggled).toBe(true);
  });
  it("fails safely on malformed authored data", () => {
    expect(
      evaluateInteraction(
        { ...fixture(type), sourceIds: [] },
        correct(fixture(type)),
      ).valid,
    ).toBe(false);
    expect(evaluateInteraction({ ...fixture(type), id: "" }, {}).complete).toBe(
      false,
    );
  });
});
it("incorrect objective answers can advance; essential checkpoint requires a correct retry", () => {
  const a = fixture("misconception");
  const signal = makeSignal(a, "lesson", { selected: ["b"] }, 1, Date.now())!;
  expect(signal.correct).toBe(false);
  expect(signal.misconceptionIds).toEqual(["fixture-misconception"]);
  expect(canAdvanceInteraction(a, signal)).toBe(true);
  expect(canAdvanceInteraction({ ...a, essential: true }, signal)).toBe(false);
  expect(
    canAdvanceInteraction(
      { ...a, essential: true },
      makeSignal(a, "lesson", correct(a), 2, Date.now())!,
    ),
  ).toBe(true);
});
it("rejects unknown IDs and malformed permutations rather than awarding credit", () => {
  expect(
    evaluateInteraction(fixture("matching"), { assignments: { a: "unknown" } })
      .complete,
  ).toBe(false);
  expect(
    evaluateInteraction(fixture("ordering"), { order: ["a", "a"] }).complete,
  ).toBe(false);
  expect(
    interactionSchema.safeParse({
      ...fixture("ordering"),
      correctOrder: ["a", "a"],
    }).success,
  ).toBe(false);
  expect(
    evaluateInteraction(fixture("singleChoice"), { selected: ["a", "b"] })
      .complete,
  ).toBe(false);
  expect(
    evaluateInteraction(fixture("matching"), { assignments: { a: "y" } })
      .correct,
  ).toBe(false);
  expect(
    evaluateInteraction(fixture("ordering"), { order: ["b", "a"] }).correct,
  ).toBe(false);
});
it("preserves fixed sequence pieces and allows honest self-assessment without wording matching", () => {
  const a = { ...fixture("sequence"), fixedIds: ["a"] };
  expect(evaluateInteraction(a, { order: ["b", "a"] }).complete).toBe(false);
  const recall = fixture("shortRecall");
  const signal = makeSignal(
    recall,
    "lesson",
    { text: "Not the reference", understanding: "incomplete" },
    1,
    Date.now(),
  )!;
  expect(signal.correct).toBeNull();
  expect(signal.struggled).toBe(true);
  expect(canAdvanceInteraction(recall, signal)).toBe(true);
});
it("migrates existing snapshots, records struggle and keeps legacy reviews functional", () => {
  const legacy = {
    ...emptyState,
    interactionHistory: undefined,
    lessonReached: undefined,
  };
  const state = stateSchema.parse(legacy);
  expect(state.interactionHistory).toEqual([]);
  const signal = makeSignal(
    fixture("misconception"),
    "hadith-isnad",
    { selected: ["b"] },
    1,
    Date.now(),
  )!;
  const next = recordInteraction(state, signal);
  expect(next.weakConcepts).toContain("isnad");
  expect(next.reviewQueue[0].conceptId).toBe("isnad");
  expect(
    stateSchema.parse(JSON.parse(JSON.stringify(next))).interactionHistory,
  ).toEqual([signal]);
  expect(review(next, "isnad", "mostly").reviewHistory).toHaveLength(1);
});
for (const depth of ["foundation", "comfortable", "deeper"] as Depth[]) {
  it(`all existing lessons launch and have valid evidence-backed ${depth} plans`, () => {
    for (const lesson of lessons) {
      const resolved = resolveLesson(lesson.id, {
        contentDepth: depth,
        newToTerminology: true,
      })!;
      const plan = lessonPlan(resolved, depth);
      expect(new Set(plan.map((x) => x.id)).size).toBe(plan.length);
      const signals = plan.flatMap((s) =>
        s.type === "interaction" && s.activity.required
          ? [
              makeSignal(
                s.activity,
                lesson.id,
                correct(s.activity),
                1,
                Date.now(),
              )!,
            ]
          : [],
      );
      expect(
        planComplete(plan, {
          reached: plan.filter((s) => s.type === "teaching").map((s) => s.id),
          signals,
        }),
      ).toBe(true);
      for (const s of plan)
        if (s.type === "interaction") {
          expect(interactionSchema.safeParse(s.activity).success).toBe(true);
          expect(
            s.activity.conceptIds.every((id) => lesson.conceptIds.includes(id)),
          ).toBe(true);
          expect(
            s.activity.sourceIds.every((id) => resolved.sourceIds.includes(id)),
          ).toBe(true);
        }
    }
  });
}
it("normal lesson finishes without writing; Deeper pilot requires purposeful self-assessed synthesis", () => {
  const foundation = lessonPlan(
    resolveLesson("foundations-islam", {
      contentDepth: "foundation",
      newToTerminology: true,
    })!,
    "foundation",
  );
  expect(
    foundation.filter(
      (s) =>
        s.type === "interaction" &&
        s.activity.required &&
        s.activity.type === "shortRecall",
    ),
  ).toHaveLength(0);
  const deeper = lessonPlan(
    resolveLesson("schools-fiqh", {
      contentDepth: "deeper",
      newToTerminology: true,
    })!,
    "deeper",
  );
  expect(
    deeper.some(
      (s) =>
        s.type === "interaction" &&
        s.activity.type === "shortRecall" &&
        s.activity.required,
    ),
  ).toBe(true);
  expect(
    deeper.some(
      (s) => s.type === "interaction" && s.activity.type === "comparison",
    ),
  ).toBe(true);
  expect(resumePlan(foundation, "removed-block")).toBe(0);
});
it("changing depth keeps identity, rejects other-depth evidence, and never duplicates completion", () => {
  const profile = profileSchema.parse({
    version: 2,
    contentDepth: "comfortable",
    interests: [],
    primaryJourney: "foundations",
    activeJourneys: [],
  });
  const done = finishLesson(emptyState, "foundations-islam");
  expect(finishLesson(done, "foundations-islam")).toBe(done);
  expect(today(profile, done).nextLesson?.id).not.toBe("foundations-islam");
  expect(
    canAdvanceInteraction(fixture("singleChoice"), {
      ...makeSignal(
        fixture("singleChoice"),
        "lesson",
        { selected: ["a"] },
        1,
        0,
      )!,
      depth: "deeper",
    }),
  ).toBe(false);
});

it("given sequence pieces do not reveal the whole answer", () => {
  const a = interactionSchema.parse({
    ...base,
    type: "sequence",
    items: [
      { id: "c", label: "C" },
      { id: "b", label: "B" },
      { id: "a", label: "A" },
    ],
    correctOrder: ["a", "b", "c"],
    fixedIds: ["a"],
    qualification: "Synthetic fixture",
  });
  expect(initialOrder(a)).toEqual(["a", "c", "b"]);
  expect(evaluateInteraction(a, { order: initialOrder(a) }).correct).toBe(
    false,
  );
});
it("completion requires every required teaching block, even after a successful check", () => {
  const plan = lessonPlan(
    resolveLesson("foundations-islam", {
      contentDepth: "foundation",
      newToTerminology: true,
    })!,
    "foundation",
  );
  const signals = plan.flatMap((s) =>
    s.type === "interaction"
      ? [
          makeSignal(
            s.activity,
            "foundations-islam",
            correct(s.activity),
            1,
            0,
          )!,
        ]
      : [],
  );
  expect(planComplete(plan, { reached: [], signals })).toBe(false);
});
