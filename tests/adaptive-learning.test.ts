import { describe, it, expect, vi } from "vitest";
import {
  buildProfile,
  emptyState,
  finishLesson,
  resolveLesson,
  resumeLesson,
  discovery,
  stateSchema,
  profileSchema,
  reviewConcept,
} from "../packages/learning";
import { scheduleReview } from "../packages/learning/scheduling";
import {
  canonicalTutorContext,
  respondToLesson,
} from "../src/lib/tutor/lesson-adapter";
import { donationUrl } from "../packages/giving/model";
import { previewAppeals } from "../packages/giving/appeals";
import {
  learningEventSchema,
  emitLearningEvent,
} from "../packages/learning/analytics";
import fixtures from "./fixtures/lesson-tutor.json";
const p = buildProfile({ interests: ["Hadith"] });
const request = {
  action: "evaluateRecall",
  lessonId: "hadith-hadith",
  blockId: "recall",
  sourceIds: [],
  learnerText: "A report has a transmission history.",
};
describe("adaptive learning boundaries", () => {
  it.each(["hadith-hadith", "hadith-isnad", "schools-fiqh", "schools-madhhab"])(
    "resolves depth without changing identity: %s",
    (id) => {
      const a = resolveLesson(id, { ...p, contentDepth: "foundation" })!;
      const b = resolveLesson(id, { ...p, contentDepth: "deeper" })!;
      expect(a.blocks).not.toEqual(b.blocks);
      expect(a.conceptIds).toEqual(b.conceptIds);
      expect(a.sourceIds).toEqual(b.sourceIds);
      expect(a.blocks.map((b) => b.id)).toContain("everyday-example");
      expect(
        resolveLesson(id, { ...p, newToTerminology: false })!.blocks,
      ).not.toEqual(a.blocks);
    },
  );
  it("migrates v1 without demographic inference or lost progress", () => {
    const old = Object.fromEntries(
      Object.entries(p).filter(
        ([k]) =>
          !["contentDepth", "learnerStage", "newToTerminology"].includes(k),
      ),
    );
    const migrated = profileSchema.parse({
      ...old,
      version: 1,
      knowledgeLevel: "Advanced",
    });
    expect(migrated.contentDepth).toBe("foundation");
    expect(migrated.version).toBe(2);
    const state = finishLesson(emptyState, "hadith-hadith");
    expect(
      stateSchema.parse({ ...state, version: 1 }).completedLessons,
    ).toEqual(state.completedLessons);
    expect(stateSchema.safeParse({ ...state, version: 99 }).success).toBe(
      false,
    );
  });
  it("resumes a stable block and completion is idempotent", () => {
    const state = {
      ...emptyState,
      activeLesson: {
        lessonId: "hadith-hadith",
        blockId: "chain",
        depth: "deeper" as const,
        newToTerminology: false,
      },
    };
    expect(resumeLesson(state)?.blockId).toBe("chain");
    const done = finishLesson(state, "hadith-hadith");
    expect(resumeLesson(done)).toBeNull();
    expect(finishLesson(done, "hadith-hadith")).toBe(done);
  });
  it("discovery follows the learner, then weak and saved concepts", () => {
    expect(discovery(p, emptyState).journey).toBe("hadith");
    expect(
      discovery({ ...p, primaryJourney: "schools" }, emptyState).journey,
    ).toBe("schools");
    expect(
      discovery(p, { ...emptyState, weakConcepts: ["ikhlas"] }).conceptIds,
    ).toContain("ikhlas");
  });
  it("uses deterministic shared scheduling across DST and migrated intervals", () => {
    const now = new Date("2026-10-25T00:30:00+01:00");
    const first = scheduleReview({ interval: 0 }, "good", now);
    expect(first.interval).toBe(1);
    expect(Date.parse(first.due) - now.getTime()).toBe(86400000);
    const second = scheduleReview(first, "good", new Date(first.due));
    const third = scheduleReview(second, "good", new Date(second.due));
    expect(second.interval).toBe(6);
    expect(third.interval).toBeGreaterThan(second.interval);
    expect(scheduleReview(third, "again", new Date(third.due)).interval).toBe(
      1,
    );
    expect(scheduleReview({ interval: 2 }, "good", now).interval).toBe(6);
    expect(scheduleReview({ interval: 2 }, "good", now)).toEqual(
      scheduleReview({ interval: 2 }, "good", now),
    );
  });
  it("records weak concepts without automatic AI grading", () => {
    const s = reviewConcept(
      finishLesson(emptyState, "hadith-hadith"),
      "isnad",
      "revisit",
    );
    expect(s.weakConcepts).toContain("isnad");
    expect(reviewConcept(s, "isnad", "comfortable").weakConcepts).not.toContain(
      "isnad",
    );
  });
  it("rejects injected content, unknown IDs and source mismatch", () => {
    for (const override of [
      { passage: "fake authority" },
      { lessonId: "missing" },
      { blockId: "missing" },
      { sourceIds: ["forged"] },
      { action: "askFollowUp" },
    ])
      expect(() =>
        canonicalTutorContext({ ...request, ...override }),
      ).toThrow();
  });
  it("uses canonical data only, fails safely, and never changes learning state", async () => {
    const before = JSON.stringify(emptyState),
      run = vi.fn().mockRejectedValue(new Error("offline"));
    const response = await respondToLesson(request, run, true);
    expect(response.mode).toBe("self-review");
    expect(run.mock.calls[0][0].input.passage).toContain("transmission");
    expect(JSON.stringify(emptyState)).toBe(before);
    expect(
      (await respondToLesson({ ...request, learnerText: "yes" }, run, true))
        .mode,
    ).toBe("self-review");
    expect((await respondToLesson(request, vi.fn(), false)).understood).toEqual(
      [],
    );
  });
  it("never accepts profile fields in the tutor request", () => {
    expect(() =>
      canonicalTutorContext({ ...request, relationshipToIslam: "private" }),
    ).toThrow();
  });
  it("accepts only canonical semantic feedback and abstains on disputed perspectives", async () => {
    const c = canonicalTutorContext(request);
    const valid = vi
      .fn()
      .mockResolvedValue({
        mode: "semantic",
        backend: "llm-semantic",
        understood: [c.ideas[0].explanation],
        revisit: c.ideas.slice(1).map((i) => i.explanation),
        corrections: [],
        copied: false,
      });
    expect((await respondToLesson(request, valid, true)).mode).toBe("semantic");
    const forged = vi
      .fn()
      .mockResolvedValue({
        mode: "semantic",
        backend: "llm-semantic",
        understood: ["Invented religious ruling"],
        revisit: [],
        corrections: [],
        copied: false,
      });
    expect((await respondToLesson(request, forged, true)).mode).toBe(
      "self-review",
    );
    expect(
      (
        await respondToLesson(
          { ...request, learnerText: "My school uses another definition." },
          valid,
          true,
        )
      ).needsScholar,
    ).toBe(true);
  });
  it.each(fixtures)(
    "keeps evaluation fixture $id grounded and labelled (not an accuracy test)",
    (fixture) => {
      expect(
        canonicalTutorContext({
          ...request,
          ...{ lessonId: fixture.lessonId, blockId: fixture.blockId },
        }).lesson.id,
      ).toBe(fixture.lessonId);
      expect(fixture.learnerText.length).toBeGreaterThan(2);
      expect(typeof fixture.expected.safeToAssess).toBe("boolean");
    },
  );
  it("blocks demo, offline, stale and unpublished giving", () => {
    const now = new Date("2026-10-12T12:00:00Z"),
      f = previewAppeals[0];
    for (const mode of ["demo", "offline", "published"])
      expect(donationUrl(f, mode, now)).toBeNull();
    const published = {
      ...f,
      state: "published" as const,
      reviewNote: "Checked current official campaign details.",
    };
    expect(donationUrl(published, "published", now)).toBe(f.sourceUrl);
    expect(donationUrl(published, "offline", now)).toBeNull();
    expect(
      donationUrl(published, "published", new Date("2027-01-01")),
    ).toBeNull();
  });
  it("analytics excludes sensitive arbitrary attributes and requires consent", () => {
    expect(
      learningEventSchema.safeParse({
        name: "review_complete",
        answer: "private",
      }).success,
    ).toBe(false);
    const sink = vi.fn();
    emitLearningEvent({ name: "review_complete" }, false, sink);
    expect(sink).not.toHaveBeenCalled();
  });
});
