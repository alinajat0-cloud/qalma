import { describe, it, expect, vi, afterEach } from "vitest";
import { siteUrl } from "../src/lib/config";
afterEach(() => vi.unstubAllEnvs());
import { resolveAuthConfiguration } from "../src/lib/auth/configuration";
import { isActiveRoute } from "../src/lib/navigation/routes";
describe("Deployment configuration boundaries", () => {
  it("enables preview only when both credentials are absent", () => {
    expect(resolveAuthConfiguration()).toEqual({ mode: "preview" });
    expect(() =>
      resolveAuthConfiguration("https://example.supabase.co", undefined),
    ).toThrow("incomplete");
    expect(() => resolveAuthConfiguration(undefined, "key")).toThrow(
      "incomplete",
    );
  });
  it.each([
    "http://remote.example",
    "javascript:alert(1)",
    "https://user:secret@example.com",
    "https://example.com/project",
    "not-a-url",
  ])("rejects invalid service origin %s", (url) => {
    expect(() =>
      resolveAuthConfiguration(url, "publishable-test-key"),
    ).toThrow();
  });
  it("normalizes configured origins and supports local Supabase", () => {
    expect(
      resolveAuthConfiguration(
        " https://project.supabase.co/ ",
        " public-key ",
      ),
    ).toEqual({
      mode: "live",
      url: "https://project.supabase.co",
      publishableKey: "public-key",
    });
    expect(
      resolveAuthConfiguration("http://127.0.0.1:54321", "public-key").mode,
    ).toBe("live");
  });
});
describe("Navigation hierarchy", () => {
  it("keeps Explore active on topic detail pages without matching lookalike routes", () => {
    expect(isActiveRoute("/explore/free-will-qadr", "/explore")).toBe(true);
    expect(isActiveRoute("/explore", "/explore")).toBe(true);
    expect(isActiveRoute("/explorer", "/explore")).toBe(false);
    expect(isActiveRoute("/learn", "/explore")).toBe(false);
  });
});

describe("Public preview URLs", () => {
  it("uses Vercel's deployment hostname when no canonical origin is set", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_URL", "qalma-review.vercel.app");
    expect(siteUrl()).toBe("https://qalma-review.vercel.app");
  });
  it("prefers an explicitly configured canonical origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://qalma.example");
    vi.stubEnv("VERCEL_URL", "qalma-review.vercel.app");
    expect(siteUrl()).toBe("https://qalma.example");
  });
});
