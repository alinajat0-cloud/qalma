import { describe, expect, it } from "vitest";
import {
  safeRedirect,
  emailSchema,
  profileSchema,
} from "../src/lib/auth/validation";
import { hasFeature } from "../src/lib/services/contracts";
import { MockAIProvider } from "../src/lib/ai/mock";
describe("Authentication input boundaries", () => {
  it.each([
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/\n/evil.test",
    "/\t/evil.test",
    null,
  ])("rejects unsafe redirect %s", (path) => {
    expect(safeRedirect(path)).toBe("/home");
  });
  it("accepts a local return route", () =>
    expect(safeRedirect("/library?tab=sources")).toBe("/library?tab=sources"));
  it("validates email and bounded profile input", () => {
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
    expect(emailSchema.parse(" reader@example.com ")).toBe(
      "reader@example.com",
    );
    expect(profileSchema.safeParse({ displayName: "R", bio: "" }).success).toBe(
      false,
    );
    expect(
      profileSchema.safeParse({ displayName: "Reader", bio: "x".repeat(501) })
        .success,
    ).toBe(false);
  });
});
describe("Provider and beta boundaries", () => {
  it("unlocks beta without inventing extra tiers", () => {
    expect(hasFeature("beta_unlocked", "deep_research")).toBe(true);
    expect(hasFeature("free", "deep_research")).toBe(false);
  });
  it("cannot fabricate evidence or approve content in mock mode", async () => {
    const provider = new MockAIProvider();
    expect((await provider.answer()).sources).toEqual([]);
    expect(
      (await provider.moderate("An educational discussion about extremism"))
        .status,
    ).toBe("review_required");
    await expect(provider.embed("text")).rejects.toThrow();
  });
});
