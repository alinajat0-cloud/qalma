import { describe, it, expect } from "vitest";
import {
  people,
  posts,
  collections,
  causes,
  charityUrl,
} from "../src/lib/demo";
import { topics } from "../src/lib/catalog";
describe("Read-only community content integrity", () => {
  it("resolves every author, related topic, story and collection destination", () => {
    for (const post of posts) {
      expect(people.some((p) => p.id === post.author)).toBe(true);
      expect(topics.some((t) => t.slug === post.topic)).toBe(true);
      if (post.cause)
        expect(causes.some((c) => c.id === post.cause)).toBe(true);
    }
    for (const c of collections) {
      expect(people.some((p) => p.id === c.author)).toBe(true);
      for (const item of c.items) {
        if (item.href.startsWith("/community/"))
          expect(posts.some((p) => item.href.endsWith(p.id))).toBe(true);
        if (item.href.startsWith("/explore/"))
          expect(topics.some((t) => item.href.endsWith(t.slug))).toBe(true);
      }
    }
    for (const cause of causes)
      expect(
        posts.some((p) => p.id === cause.story && p.type === "story"),
      ).toBe(true);
  });
  it("uses unique route identifiers and only safe collection links", () => {
    for (const records of [people, posts, collections, causes])
      expect(new Set(records.map((r) => r.id)).size).toBe(records.length);
    for (const c of collections)
      for (const item of c.items)
        expect(
          item.href.startsWith("/") || item.href.startsWith("https://"),
        ).toBe(true);
    expect(new URL(charityUrl).origin).toBe(
      "https://www.islamic-relief.org.uk",
    );
  });
});
