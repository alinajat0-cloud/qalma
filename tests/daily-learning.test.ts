import { describe, it, expect } from "vitest";
import {
  completeLesson,
  reviewConcept,
  emptyState,
  stateSchema,
} from "../src/lib/daily/model";
import {
  journeys,
  lessons,
  recommendJourney,
} from "../src/lib/daily/curriculum";
describe("daily learning progression", () => {
  it("has four complete five-lesson journeys with source-backed concepts", () => {
    expect(journeys).toHaveLength(4);
    for (const j of journeys) {
      const rows = lessons.filter((l) => l.journey === j.id);
      expect(rows).toHaveLength(5);
      for (const l of rows) {
        expect(l.term.meaning.length).toBeGreaterThan(30);
        expect(l.term.sourceIds.length).toBeGreaterThan(0);
      }
    }
  });
  it("completion is idempotent and schedules tomorrow without claiming mastery", () => {
    const now = new Date("2026-10-16T12:00:00Z");
    const s = completeLesson(
      emptyState,
      "foundations-islam",
      "foundations",
      "islam",
      now,
    );
    expect(
      completeLesson(s, "foundations-islam", "foundations", "islam", now),
    ).toBe(s);
    expect(s.journeyProgress.foundations).toBe(1);
    expect(s.reviewQueue[0].due).toBe("2026-10-17T12:00:00.000Z");
    expect(s.conceptMastery).toEqual({});
    expect(stateSchema.safeParse(s).success).toBe(true);
  });
  it("tracks self-review honestly and advances intervals", () => {
    let s = completeLesson(
      emptyState,
      "foundations-islam",
      "foundations",
      "islam",
    );
    s = reviewConcept(s, "islam", "comfortable");
    expect(s.reviewQueue[0].interval).toBe(1);
    s = reviewConcept(s, "islam", "comfortable");
    expect(s.reviewQueue[0].interval).toBe(6);
    s = reviewConcept(s, "islam", "revisit");
    expect(s.reviewQueue[0].interval).toBe(1);
    expect(s.weakConcepts).toContain("islam");
    expect(s.reviewHistory).toHaveLength(3);
  });
  it("recommends from declared interests only", () => {
    expect(recommendJourney(["Hadith"])).toBe("hadith");
    expect(recommendJourney(["Islamic History"])).toBe("foundations");
  });
});
