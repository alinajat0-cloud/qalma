import { describe, expect, it, vi } from "vitest";
import { preserveAndReset } from "../packages/learning/recovery";
import { authoredHelp } from "../packages/learning/help";
import {
  emptyState,
  stateSchema,
  profileSchema,
} from "../packages/learning/model";
describe("local learning recovery", () => {
  it("preserves the exact unreadable payload before replacing active state", async () => {
    const values = new Map([["qalma.learning.v1", "broken { private"]]);
    const storage = {
      getItem: async (k: string) => values.get(k) ?? null,
      setItem: vi.fn(async (k: string, v: string) => {
        values.set(k, v);
      }),
    };
    await preserveAndReset(storage, JSON.stringify(emptyState), 42);
    expect(values.get("qalma.learning.recovery.42")).toBe("broken { private");
    expect(storage.setItem.mock.calls.map((c) => c[0])).toEqual([
      "qalma.learning.recovery.42",
      "qalma.learning.v1",
    ]);
  });
  it("does not overwrite active state if backup fails", async () => {
    const setItem = vi.fn().mockRejectedValue(new Error("disk full"));
    await expect(
      preserveAndReset({ getItem: async () => "corrupt", setItem }, "fresh"),
    ).rejects.toThrow("disk full");
    expect(setItem).toHaveBeenCalledTimes(1);
  });
  it("migrates existing states to the first-run method introduction", () => {
    const old = { ...emptyState } as Partial<typeof emptyState>;
    delete old.methodIntroduced;
    expect(stateSchema.parse(old).methodIntroduced).toBe(false);
    expect(
      stateSchema.parse({ ...emptyState, methodIntroduced: true })
        .methodIntroduced,
    ).toBe(true);
  });
});
describe("authored contextual help", () => {
  it("offers source-linked authored examples without requiring a model", () => {
    const result = authoredHelp("hadith-isnad", "Give me an example");
    expect(result?.text).toContain("analogy");
    expect(result?.sourceIds.length).toBeGreaterThan(0);
  });
  it("abstains on missing lesson support", () => {
    expect(authoredHelp("missing", "Go deeper")).toBeNull();
    expect(authoredHelp("foundations-islam", "Give me an example")).toBeNull();
  });
});

it("migrates legacy profile residue without losing learning preferences", () => {
  const profile = profileSchema.parse({
    version: 1,
    interests: ["Hadith"],
    primaryJourney: "hadith",
    activeJourneys: ["hadith"],
    relationshipToIslam: "private",
    ageRange: "adult",
    knowledgeLevel: "legacy",
    goals: ["old"],
    dailyMinutes: 5,
    learningStyles: [],
    optionalRegions: [],
  });
  expect(profile.interests).toEqual(["Hadith"]);
  expect(profile.primaryJourney).toBe("hadith");
  expect(profile).not.toHaveProperty("relationshipToIslam");
  expect(profile).not.toHaveProperty("knowledgeLevel");
  expect(profile.version).toBe(2);
});
