import { describe, it, expect } from "vitest";
import {
  buildProfile,
  emptyState,
  finishLesson,
  lessons,
  profileSchema,
  stateSchema,
  today,
} from "../packages/learning";
import { recommendedPath } from "../packages/learning/path";
import { availableHelpActions, authoredHelp } from "../packages/learning/help";
import { sourceRole } from "../packages/learning/source-roles";
import { feedbackPlan, motionDuration } from "../packages/learning/sensory";
const now = new Date("2026-10-23T12:00:00Z");
const profile = buildProfile({ interests: ["Hadith"] });
describe("recommended path", () => {
  it("honours interests and exposes one current lesson while allowing exploration", () => {
    const path = recommendedPath(profile, emptyState, now);
    expect(path.nextLesson?.id).toBe("hadith-hadith");
    expect(
      path.stages.flatMap((s) => s.nodes).filter((n) => n.state === "current"),
    ).toHaveLength(1);
    expect(
      path.stages[0].nodes.find((n) => n.lessonId === "hadith-sunnah")?.state,
    ).toBe("available");
  });
  it("moves past a complete Journey without requiring another manual selection", () => {
    let state = stateSchema.parse(emptyState);
    for (const l of lessons.filter((l) => l.journey === "hadith"))
      state = finishLesson(state, l.id);
    expect(today(profile, state, now).nextLesson?.journey).not.toBe("hadith");
    expect(
      recommendedPath(profile, state, now)
        .stages.filter((s) => s.journeyId === "hadith")
        .every((s) => s.complete),
    ).toBe(true);
  });
  it("resumes an optional branch and preserves its exact lesson across serialization", () => {
    const state = stateSchema.parse({
      ...emptyState,
      activeLesson: {
        lessonId: "character-sabr",
        blockId: "context",
        depth: "deeper",
        newToTerminology: false,
      },
    });
    const restored = stateSchema.parse(JSON.parse(JSON.stringify(state)));
    const restoredProfile = profileSchema.parse(
      JSON.parse(JSON.stringify(profile)),
    );
    expect(recommendedPath(restoredProfile, restored, now).nextStep).toEqual({
      kind: "lesson",
      lessonId: "character-sabr",
    });
    expect(restored.activeLesson?.blockId).toBe("context");
  });
  it("prepares due review and a calm rest state after the finite daily ritual", () => {
    const state = stateSchema.parse({
      ...emptyState,
      completedLessons: { "hadith-hadith": now.toISOString() },
      reviewQueue: [{ conceptId: "hadith", due: "2026-10-22", interval: 1 }],
    });
    expect(recommendedPath(profile, state, now).nextStep).toEqual({
      kind: "review",
      conceptId: "hadith",
    });
    expect(
      recommendedPath(profile, state, now).stages[0].nodes.find(
        (n) => n.kind === "review",
      )?.state,
    ).toBe("review");
    state.reviewHistory = [
      { conceptId: "hadith", at: now.toISOString(), confidence: "comfortable" },
    ];
    expect(recommendedPath(profile, state, now).nextStep.kind).toBe("rest");
  });
  it("keeps the same lesson-first daily action before learning, even with due reviews", () => {
    const state = stateSchema.parse({
      ...emptyState,
      reviewQueue: [{ conceptId: "hadith", due: "2026-10-22", interval: 1 }],
    });
    expect(recommendedPath(profile, state, now).nextStep).toEqual({
      kind: "lesson",
      lessonId: "hadith-hadith",
    });
  });
  it("retains every lesson exactly once, including short final stages", () => {
    const p = recommendedPath(profile, emptyState, now);
    const ids = p.stages.flatMap((s) =>
      s.nodes.filter((n) => n.kind === "lesson").map((n) => n.lessonId),
    );
    expect(new Set(ids).size).toBe(lessons.length);
    expect(ids).toHaveLength(lessons.length);
    expect(p.stages.some((s) => s.total === 1)).toBe(true);
  });
  it("preference switches guide the next unopened Journey without erasing completion", () => {
    const s = stateSchema.parse({
      ...emptyState,
      completedLessons: { "hadith-hadith": "2026-10-20" },
    });
    const switched = { ...profile, primaryJourney: "character" };
    expect(recommendedPath(switched, s, now).nextLesson?.id).toBe(
      "character-ikhlas",
    );
    expect(recommendedPath(switched, s, now).completed).toBe(1);
  });
});
describe("honest help and sensory contracts", () => {
  it("never exposes missing authored actions without a verified semantic capability", () => {
    for (const l of lessons)
      for (const action of availableHelpActions(l.id))
        expect(authoredHelp(l.id, action)?.text.trim().length).toBeGreaterThan(
          0,
        );
    expect(availableHelpActions("missing")).toEqual([]);
    expect(availableHelpActions("foundations-islam")).not.toContain(
      "Give me an example",
    );
  });
  it("distinguishes primary text from scholarly context", () => {
    expect(sourceRole("quran-16-97")?.label).toBe("Primary Islamic source");
    expect(sourceRole("sep-arabic-islamic-religion")?.label).toBe(
      "Scholarly context",
    );
    expect(sourceRole("missing")).toBeNull();
  });
  it("respects sound off, haptics off and reduced motion independently", () => {
    expect(
      feedbackPlan("complete", { sound: false, haptics: false }, true),
    ).toEqual({ sound: false, haptic: false, animate: false });
    expect(
      feedbackPlan("confirm", { sound: true, haptics: true }, false).sound,
    ).toBe(false);
    expect(motionDuration(true, "enter")).toBe(0);
  });
});
