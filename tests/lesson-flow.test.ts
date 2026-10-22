import { expect, it } from "vitest";
import {
  revealRecall,
  previousIdea,
  stageGroups,
} from "../packages/learning/lesson-flow";
it("requires retrieval effort before comparison, and comparison is not completion", () => {
  expect(revealRecall(" \n ")).toBe("attempt");
  expect(revealRecall("A chain describes transmission")).toBe("compare");
});
it("previous navigation stays within the lesson", () => {
  expect(previousIdea(0)).toBe(0);
  expect(previousIdea(3)).toBe(2);
});
it("stages preserve every lesson for variable curriculum sizes", () => {
  for (const size of [0, 1, 2, 5, 7, 12]) {
    const lessons = Array.from({ length: size }, (_, i) => i);
    const stages = stageGroups(lessons);
    expect(stages.flat()).toEqual(lessons);
    expect(stages.every((s) => s.length > 0 && s.length <= 2)).toBe(true);
  }
});
