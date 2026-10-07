import { describe, it, expect } from "vitest";
import { searchQalma, isSafeSource, needsSource } from "../src/lib/discovery";
describe("Universal preview discovery", () => {
  it("finds qadr across topics, sources, discussion and people", () => {
    const kinds = searchQalma("QADR").map((r) => r.kind);
    for (const kind of ["Topics", "Sources", "Discussions", "People"])
      expect(kinds).toContain(kind);
  });
  it("handles empty, whitespace, unknown and multiword searches", () => {
    expect(searchQalma("  ")).toEqual([]);
    expect(searchQalma("no-such-reader-928")).toEqual([]);
    expect(
      searchQalma("free will").some((r) => r.id === "topic-free-will-qadr"),
    ).toBe(true);
  });
});
describe("Creation source prompts", () => {
  it("requires a source for explicit claims and common claim wording", () => {
    expect(needsSource("claim", "a statement")).toBe(true);
    expect(needsSource("reflection", "All scholars agree")).toBe(true);
    expect(
      needsSource("reflection", "I am still thinking about this question"),
    ).toBe(false);
  });
  it("rejects unsafe references", () => {
    for (const url of [
      "javascript:alert(1)",
      "http://example.com",
      "https://name:password@example.com",
      "not a URL",
    ])
      expect(isSafeSource(url)).toBe(false);
    expect(isSafeSource("https://example.org/source")).toBe(true);
  });
});
