import { describe, it, expect } from "vitest";
import {
  dailyRitual,
  buildProfile,
  emptyState,
  finishLesson,
} from "../packages/learning";
import { lessonTrust } from "../packages/learning/trust";
const profile = buildProfile({ interests: ["Hadith"] });
const now = new Date("2026-10-19T12:00:00Z");
describe("finite daily ritual", () => {
  it("uses the resumed lesson journey", () => {
    const plan = dailyRitual(
      profile,
      {
        ...emptyState,
        activeLesson: {
          lessonId: "schools-fiqh",
          blockId: "opening",
          depth: "foundation",
          newToTerminology: true,
        },
      },
      now,
    );
    expect(plan.journey.id).toBe("schools");
    expect(plan.next?.id).toBe("schools-fiqh");
  });
  it("finishes after a lesson and returns to learning the next day", () => {
    const completed = finishLesson(emptyState, "hadith-hadith");
    const state = {
      ...completed,
      completedLessons: { "hadith-hadith": now.toISOString() },
      reviewQueue: [],
    };
    expect(dailyRitual(profile, state, now).done).toBe(true);
    expect(
      dailyRitual(profile, state, new Date("2026-10-20T12:00:00Z")).done,
    ).toBe(false);
  });
  it("uses the Stage 2 budget and includes concepts due earlier today", () => {
    const state = {
      ...emptyState,
      reviewQueue: ["hadith", "isnad", "matn"].map((conceptId) => ({
        conceptId,
        due: "2026-10-19T10:00:00Z",
        interval: 1,
      })),
    };
    expect(dailyRitual(profile, state, now).due).toHaveLength(3);
  });
  it("does not fabricate review credentials or label every lesson disputed", () => {
    expect(lessonTrust("schools-madhhab").knowledgeStatus).toBe(
      "known_disagreement",
    );
    expect(lessonTrust("schools-madhhab").reviewer).toBeNull();
    expect(lessonTrust("hadith-isnad").knowledgeStatus).toBeNull();
  });
});
