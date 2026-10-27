import { it, expect } from "vitest";
import {
  interactionSchema,
  conceptTargetWarnings,
} from "../packages/learning/interactions/schema";
import { makeSignal } from "../packages/learning/interactions/engine";
const activity = interactionSchema.parse({
  id: "test",
  type: "singleChoice",
  conceptIds: ["islam", "iman"],
  sourceIds: ["quran-49-14"],
  prompt: "Test",
  feedback: "Test feedback",
  depth: "foundation",
  options: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ],
  correctIds: ["a"],
  primaryConceptId: "islam",
  supportingConceptIds: ["iman"],
});
it("targets only the explicit primary concept in new memory evidence", () =>
  expect(
    makeSignal(
      activity,
      "foundations-islam",
      { selected: ["a"] },
      1,
      0,
      new Date("2026-10-27"),
    )?.conceptIds,
  ).toEqual(["islam"]));
it("rejects invalid primary/support assignments", () => {
  expect(
    interactionSchema.safeParse({ ...activity, primaryConceptId: "missing" })
      .success,
  ).toBe(false);
  expect(
    interactionSchema.safeParse({
      ...activity,
      supportingConceptIds: ["islam"],
    }).success,
  ).toBe(false);
});
it("warns about legacy broad targets without rewriting them", () => {
  const { primaryConceptId: _primary, ...legacy } = activity;
  void _primary;
  expect(
    conceptTargetWarnings(legacy, new Set(["islam", "iman"])),
  ).toHaveLength(1);
  expect(legacy.conceptIds).toHaveLength(2);
});
