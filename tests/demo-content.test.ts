import { describe, it, expect } from "vitest";
import {
  sources,
  topics,
  briefs,
  readingPaths,
  authors,
  getSources,
  visibleBriefs,
} from "../src/lib/content/corpus";
import { sourceSchema } from "../src/lib/content/types";
import { validateCitations } from "../src/lib/content/summarize";
import { searchIndex } from "../src/lib/discovery";
describe("Curated corpus integrity", () => {
  it("has breadth without inventing users, scripture text, or social metrics", () => {
    expect(topics.length).toBeGreaterThanOrEqual(25);
    expect(sources.length).toBeGreaterThanOrEqual(40);
    expect(readingPaths.length).toBeGreaterThanOrEqual(10);
    for (const s of sources) {
      expect(sourceSchema.safeParse(s).success).toBe(true);
      expect(s).not.toHaveProperty("text");
      expect(s).not.toHaveProperty("likes");
      expect(s).not.toHaveProperty("followers");
    }
    for (const b of briefs) {
      expect(b).not.toHaveProperty("replies");
      expect(b).not.toHaveProperty("author");
      expect(b.state).toBe("pending_review");
    }
  });
  it("resolves every topic, section citation, author and path without dangling routes", () => {
    for (const b of briefs) {
      expect(topics.some((t) => t.slug === b.topic)).toBe(true);
      expect(() =>
        validateCitations(b.sections, getSources(b.sourceIds)),
      ).not.toThrow();
    }
    for (const t of topics) {
      expect(() => getSources(t.sourceIds)).not.toThrow();
      expect(briefs.some((b) => b.topic === t.slug)).toBe(true);
    }
    for (const p of readingPaths)
      for (const slug of p.topics)
        expect(topics.some((t) => t.slug === slug)).toBe(true);
    for (const a of authors) {
      expect(a.sourceIds.length).toBeGreaterThan(0);
      for (const s of getSources(a.sourceIds))
        expect(s.author).toContain(a.name);
    }
    for (const list of [sources, briefs, readingPaths, authors, searchIndex])
      expect(new Set(list.map((r) => r.id)).size).toBe(list.length);
  });
  it("does not promote preview drafts to production publication", () => {
    expect(visibleBriefs(false)).toEqual([]);
    expect(visibleBriefs(true)).toHaveLength(briefs.length);
  });
  it("labels perspectives and gives free will more than two positions", () => {
    const b = briefs.find((b) => b.id === "free-will-qadr")!;
    for (const name of ["Mu’tazili", "Ash’ari", "Maturidi", "Athari"])
      expect(b.sections.some((s) => s.label.includes(name))).toBe(true);
    for (const s of sources)
      expect(s.perspective_label.length).toBeGreaterThan(5);
  });
});
