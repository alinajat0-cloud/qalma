import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import {
  assetEntries,
  validateContentMappings,
  getAsset,
  getSubjectAsset,
  getJourneyAsset,
  getGiveAsset,
  getTutorAsset,
  getOnboardingAsset,
  nativeFallbacks,
  validateAssetRegistry,
  streakVisualKey,
} from "../packages/visuals/registry";
import {
  getLearningVisual,
  moveVisualItem,
  selectVisualOption,
  visualFamilyByType,
  visualMotionDuration,
} from "../packages/visuals/learning";
import { validateVisualConfiguration } from "../packages/visuals/configuration";
import { completionVisual } from "../packages/visuals/completion";
import { lessons } from "../packages/learning/curriculum";
import { resolveLesson } from "../packages/learning/variants";
import { lessonPlan } from "../packages/learning/interactions/plan";
import {
  evaluateInteraction,
  makeSignal,
  type Response,
} from "../packages/learning/interactions/engine";
import { emptyState } from "../packages/learning/model";
import { interactionSchema } from "../packages/learning/interactions/schema";
describe("Approved art registry", () => {
  it("rejects incorrect and duplicated content mappings", () => {
    expect(validateContentMappings()).toEqual([]);
    const key = getSubjectAsset("foundations")!.key;
    expect(validateContentMappings({ subjects: { a: key, b: key } })).toContain(
      "duplicate_mapping:subjects:b",
    );
    expect(validateContentMappings({ journeys: { a: key } })).toContain(
      "invalid_mapping:journeys:a",
    );
  });
  it("preserves every imported source byte", () => {
    for (const a of assetEntries) {
      const b = fs.readFileSync(`apps/mobile/assets/approved/${a.file}`);
      expect(createHash("sha256").update(b).digest("hex")).toBe(a.sha256);
      expect(b.length).toBe(a.bytes);
    }
  });
  it("has unique keys and acknowledged fallback exceptions", () => {
    const r = validateAssetRegistry();
    expect(r.errors).toEqual([]);
    expect(r.missingCore.every((k) => !!nativeFallbacks[k])).toBe(true);
  });
  it("rejects duplicates, wrong roles, unsupported files and dimensions", () => {
    const a = assetEntries[0];
    expect(validateAssetRegistry([a, a]).errors).toContain(
      `duplicate_key:${a.key}`,
    );
    expect(
      validateAssetRegistry([
        { ...a, role: "wrong", file: "../bad.svg", width: 0 },
      ]).errors,
    ).toHaveLength(3);
  });
  it("does not substitute a subject cover for a Journey", () => {
    expect(
      getAsset(getSubjectAsset("foundations")!.key, "journey_cover"),
    ).toBeNull();
    expect(getJourneyAsset("schools")).toBeNull();
  });
  it("supports exact canonical mappings and missing covers", () => {
    expect(getSubjectAsset("quran")?.file).toContain("Qur'an.png");
    expect(getSubjectAsset("tafsir")).toBeNull();
    expect(getSubjectAsset("unknown")).toBeNull();
    expect(getJourneyAsset("hadith")?.file).toContain(
      "Knowledge and Transmission.png",
    );
  });
  it("resolves Give, Guide and onboarding keys without claiming donation completion", () => {
    expect(getGiveAsset("give-place-gaza")).not.toBeNull();
    expect(getGiveAsset("give-place-uyghur")).toBeNull();
    expect(getGiveAsset("give-complete")).toBeNull();
    expect(getTutorAsset("tutor-source-context")).not.toBeNull();
    expect(getOnboardingAsset(2)).toBeNull();
  });
  it.each([
    [0, null],
    [1, "streak-start"],
    [2, "streak-building"],
    [5, "streak-established"],
    [7, "streak-week-milestone"],
    [30, "streak-month-milestone"],
    [100, "streak-major-milestone"],
    [-2, null],
  ])("maps real streak %s", (days, key) => {
    expect(streakVisualKey(days as number)).toBe(key);
  });
});
describe("Visual activity compatibility", () => {
  it("covers every current interaction type", () => {
    expect(Object.keys(visualFamilyByType)).toHaveLength(16);
    expect(getLearningVisual({})).toBeNull();
  });
  for (const depth of ["foundation", "comfortable", "deeper"] as const)
    for (const lesson of lessons)
      it(`${lesson.id} / ${depth}: authored evidence preserved`, () => {
        const resolved = resolveLesson(lesson.id, {
          contentDepth: depth,
          newToTerminology: true,
        })!;
        for (const step of lessonPlan(resolved, depth)) {
          if (step.type !== "interaction") continue;
          const a = step.activity,
            visual = getLearningVisual(a)!;
          expect(visual.activity).toEqual(a);
          expect(visual.conceptIds).toEqual(a.conceptIds);
          const response: Response =
            "options" in a
              ? { selected: a.correctIds }
              : "targets" in a
                ? {
                    assignments: Object.fromEntries(
                      a.items.map((i) => [i.id, i.targetId]),
                    ),
                  }
                : "correctOrder" in a
                  ? { order: a.correctOrder }
                  : a.type === "reveal"
                    ? { revealed: a.items.map((i) => i.id) }
                    : {
                        text: "Synthetic response",
                        understanding: "acceptable",
                      };
          expect(evaluateInteraction(visual.activity, response)).toEqual(
            evaluateInteraction(a, response),
          );
          const signal = makeSignal(
            visual.activity,
            lesson.id,
            response,
            2,
            Date.now() - 1000,
          )!;
          expect(signal.interactionId).toBe(a.id);
          expect(signal.attempts).toBe(2);
          expect(signal.conceptIds).toEqual(a.conceptIds);
        }
      });
  it("keeps fixed ordering nodes and bounds", () => {
    expect(moveVisualItem(["a", "b", "c"], ["b"], "a", 1)).toEqual([
      "c",
      "b",
      "a",
    ]);
    expect(moveVisualItem(["a", "b"], ["b"], "a", 1)).toEqual(["a", "b"]);
    expect(moveVisualItem(["a", "b"], [], "a", -1)).toEqual(["a", "b"]);
  });
  it("preserves selection semantics", () => {
    expect(
      selectVisualOption("singleChoice", { selected: ["a"] }, "b"),
    ).toEqual({ selected: ["b"] });
    expect(
      selectVisualOption("multiChoice", { selected: ["a", "b"] }, "a"),
    ).toEqual({ selected: ["b"] });
  });
  it("turns off motion for Reduce Motion", () => {
    expect(visualMotionDuration(true)).toBe(0);
    expect(visualMotionDuration(false)).toBeLessThanOrEqual(400);
  });
  it("validates optional timeline and story references without adding facts", () => {
    const a = interactionSchema.parse({
      id: "fixture",
      type: "sequence",
      conceptIds: ["test"],
      sourceIds: ["test"],
      depth: "foundation",
      prompt: "Synthetic sequence",
      feedback: "Synthetic",
      items: [
        { id: "a", label: "A" },
        { id: "b", label: "B" },
        { id: "c", label: "C" },
      ],
      correctOrder: ["a", "b", "c"],
      qualification: "Synthetic test only",
    });
    for (const renderer of [
      "timeline",
      "storyStrip",
      "process",
      "sourceChain",
    ]) {
      expect(
        validateVisualConfiguration(
          { interactionId: a.id, renderer, itemIds: ["a", "b", "c"] },
          a,
        ),
      ).not.toBeNull();
    }
    expect(
      validateVisualConfiguration(
        {
          interactionId: a.id,
          renderer: "timeline",
          itemIds: ["a", "invented"],
        },
        a,
      ),
    ).toBeNull();
    expect(
      validateVisualConfiguration(
        {
          interactionId: a.id,
          renderer: "conceptMap",
          itemIds: ["a", "b", "c"],
        },
        a,
      ),
    ).toBeNull();
  });
  it("does not fabricate a completion event", () => {
    expect(completionVisual(emptyState, "foundations-islam")).toBeNull();
  });
});
