import { describe, it, expect } from "vitest";
import {
  RequestGate,
  modelTier,
  questionKey,
} from "../src/lib/product/controls";
import { readProductRequest } from "../src/lib/product/http";
import { tutorReading } from "../src/lib/agents/tutor-reading";
import { readingEditions, sectionPassage } from "../src/lib/reading/catalog";
import {
  groundedQuestion,
  scheduleRecall,
  createRecall,
} from "../src/lib/recall/engine";
import { briefs } from "../src/lib/content/corpus";
import { learningProgress } from "../src/lib/learning/progress";
import { savedAnswers } from "../src/lib/learning/saved-answers";
describe("Product boundaries", () => {
  it("limits bursts and resets bounded windows", () => {
    const gate = new RequestGate(2, 100);
    expect(gate.allow("reader", 0)).toBe(true);
    expect(gate.allow("reader", 1)).toBe(true);
    expect(gate.allow("reader", 2)).toBe(false);
    expect(gate.allow("reader", 101)).toBe(true);
  });
  it("rejects cross-origin, oversized and non-JSON requests", async () => {
    const request = (
      body: string,
      origin = "https://qalma.test",
      type = "application/json",
    ) =>
      new Request("https://qalma.test/api/ask", {
        method: "POST",
        headers: { origin, "content-type": type },
        body,
      });
    await expect(
      readProductRequest(request("{}", "https://evil.test")),
    ).rejects.toThrow();
    await expect(
      readProductRequest(request("x".repeat(12001))),
    ).rejects.toThrow();
    await expect(
      readProductRequest(request("{}", undefined, "text/plain")),
    ).rejects.toThrow();
    await expect(
      readProductRequest(request('{"question":"Hello"}')),
    ).resolves.toEqual({ question: "Hello" });
  });
  it("keys filtered answers separately and selects stronger comparison paths", () => {
    expect(questionKey(" What is wudu? ")).toBe(questionKey("what is wudu?"));
    expect(questionKey("wudu", { school: "Hanafi" })).not.toBe(
      questionKey("wudu", { school: "Maliki" }),
    );
    expect(modelTier("Compare schools on wudu")).toBe("complex");
  });
});
describe("Source-bound learning", () => {
  it("turns selected passages into valid concept questions scheduled tomorrow", () => {
    const edition = readingEditions[0];
    const result = tutorReading(
      edition.id,
      sectionPassage(edition.sections[0]),
      new Date("2026-10-14T12:00:00Z"),
    );
    expect(result.questions).toHaveLength(1);
    expect(groundedQuestion(result.questions[0])).toBe(true);
    expect(result.questions[0].prompt).toBe(edition.sections[0].question);
    expect(result.questions[0].due).toBe("2026-10-15T12:00:00.000Z");
    expect(() =>
      tutorReading(edition.id, "invented passage with no source"),
    ).toThrow();
  });
  it("migrates legacy reviews into the shared scheduler", () => {
    const q = { ...createRecall(briefs[0])[0], interval: 90, reviews: 10 };
    for (const [rating, interval] of [
      ["Review again", 1],
      ["Almost", 6],
      ["Got it", 6],
      ["Easy", 6],
    ] as const)
      expect(scheduleRecall(q, rating).interval).toBe(interval);
  });
  it("does not fabricate empty progress and only counts saved activity", () => {
    const empty = learningProgress({});
    expect(empty.reviews).toBe(0);
    expect(empty.completed).toHaveLength(0);
    const p = learningProgress({
      [`reading:${briefs[0].id}`]: "opened",
      [`highlight:${briefs[0].id}`]: "passage",
    });
    expect(p.started).toHaveLength(1);
    expect(p.highlights).toBe(1);
  });
  it("ignores malformed and unsafe saved answers", () => {
    expect(savedAnswers({ "answer:test": "{bad" })).toEqual([]);
    expect(
      savedAnswers({
        "answer:test": JSON.stringify({
          question: "x",
          claims: ["y"],
          sources: [{ title: "x", url: "javascript:alert(1)" }],
          savedAt: "today",
        }),
      }),
    ).toEqual([]);
  });
});
