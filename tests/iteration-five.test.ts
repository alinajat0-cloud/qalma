import { describe, expect, it } from "vitest";
import { retrieveAnswer } from "../src/lib/content/retrieve";
import { briefs, getSources } from "../src/lib/content/corpus";
import { culturalImages } from "../src/lib/content/images";
import {
  fromCrossref,
  fromOpenAlex,
  fromDOAJ,
  discoverLiterature,
  publicLink,
} from "../src/lib/academic/discovery";
import {
  createRecall,
  groundedQuestion,
  parseRecall,
  recallFeedback,
  scheduleRecall,
} from "../src/lib/recall/engine";
describe("Natural-language retrieval and authority", () => {
  for (const q of [
    "Is our fate written for us and to what extent is it dependent on us?",
    "predestination",
    "faet and freewil",
    "Does destiny mean I have no choice?",
  ])
    it(`maps ${q} to qadar`, () =>
      expect(retrieveAnswer(q).topic?.slug).toBe("free-will-qadr"));
  it("maps schools of law to madhhab", () =>
    expect(retrieveAnswer("Why different schools of law?").topic?.slug).toBe(
      "madhhab",
    ));
  it("uses pretrained vector results independently of literal keywords", () =>
    expect(
      retrieveAnswer("An unfamiliar paraphrase", [
        { slug: "free-will-qadr", score: 0.7 },
      ]).topic?.slug,
    ).toBe("free-will-qadr"));
  it("rejects weak embeddings and unsupported questions", () => {
    const a = retrieveAnswer("How do I repair a refrigerator?", [
      { slug: "free-will-qadr", score: 0.15 },
    ]);
    expect(a.status).toBe("insufficient");
    expect(a.sources).toEqual([]);
  });
  it("never grounds on community discussion", () => {
    const a = retrieveAnswer("fate");
    expect(a.sources.every((s) => s.authority_level <= 4)).toBe(true);
    a.sections.forEach((s) =>
      expect(
        s.sourceIds.every((id) => a.sources.some((c) => c.id === id)),
      ).toBe(true),
    );
  });
});
describe("Discovery rights and safe metadata", () => {
  it("does not infer OA from a Crossref licence or copy abstracts", () => {
    const w = fromCrossref({
      DOI: "10.1234/example",
      title: ["An introduction"],
      abstract: "copyright",
      license: [{ URL: "https://creativecommons.org/licenses/by/4.0/" }],
    });
    expect(w?.openAccess).toBeNull();
    expect(w?.abstract).toBeNull();
    expect(w?.fullTextUrl).toBeNull();
  });
  it("requires OA and licence for an OA full-text link", () => {
    const record = {
      id: "https://openalex.org/W123",
      display_name: "A paper",
      doi: null,
      publication_year: 2020,
      authorships: [],
      cited_by_count: 3,
      open_access: { is_oa: true },
      primary_location: null,
      best_oa_location: {
        pdf_url: "https://example.org/paper.pdf",
        license: null,
      },
    };
    expect(fromOpenAlex(record)?.fullTextUrl).toBeNull();
    record.best_oa_location.license = "cc-by" as never;
    expect(fromOpenAlex(record)?.fullTextUrl).toBe(
      "https://example.org/paper.pdf",
    );
  });
  it("normalizes DOAJ without manufacturing citation counts", () => {
    const w = fromDOAJ({
      id: "abc",
      bibjson: {
        title: "A paper",
        year: "2020",
        journal: { title: "Journal", license: [{ type: "CC BY" }] },
        link: [{ type: "fulltext", url: "https://example.org/article" }],
      },
    });
    expect(w?.openAccess).toBe(true);
    expect(w?.citations).toBeNull();
    expect(w?.fullTextUrl).toBe("https://example.org/article");
  });
  it("rejects unsafe outbound links", () => {
    for (const url of [
      "javascript:alert(1)",
      "https://localhost/a",
      "https://user:secret@example.org",
    ])
      expect(publicLink(url)).toBeNull();
  });
  it("reports provider failures independently", async () => {
    const result = await discoverLiterature("Islam", async () => {
      throw new Error("offline");
    });
    expect(result.works).toEqual([]);
    expect(result.providers.every((p) => p.status === "unavailable")).toBe(
      true,
    );
  });
});
describe("Museum imagery", () => {
  it("records verified rights, provenance and meaningful alternatives for each asset", () => {
    culturalImages.forEach((image) => {
      expect(image.licence).toBe("Public domain / CC0");
      expect(image.sourceUrl).toMatch(
        /^https:\/\/www.metmuseum.org\/art\/collection\/search\/\d+$/,
      );
      expect(image.alt.length).toBeGreaterThan(30);
      expect(image.creator).toBeTruthy();
      expect(image.date).toBeTruthy();
      expect(image.topics.length).toBeGreaterThan(0);
    });
  });
});
describe("Grounded recall", () => {
  const brief = briefs[0];
  const now = new Date("2026-10-09T12:00:00Z");
  it("creates five or six mixed exercises with valid citations", () => {
    const qs = createRecall(brief, undefined, now);
    expect(qs.length).toBeGreaterThanOrEqual(5);
    expect(qs.length).toBeLessThanOrEqual(6);
    expect(new Set(qs.map((q) => q.kind)).size).toBe(5);
    qs.forEach((q) => {
      expect(groundedQuestion(q)).toBe(true);
      expect(getSources(q.sourceIds).length).toBeGreaterThan(0);
    });
  });
  it("only accepts highlights present in the reading", () => {
    expect(
      createRecall(brief, "an invented claim with invented sources"),
    ).toEqual([]);
    expect(createRecall(brief, brief.sections[0].text)).toHaveLength(2);
  });
  it("requires an attempt or explicit unknown before revealing", () => {
    const q = createRecall(brief)[0];
    expect(() => recallFeedback(q, "")).toThrow();
    expect(recallFeedback(q, "", true).model).toBe(q.passage);
  });
  it("never fabricates a reference answer or accepts tampered citations", () => {
    const q = createRecall(brief)[0];
    expect(recallFeedback(q, "My explanation").model).toBe(q.passage);
    expect(
      parseRecall(JSON.stringify([{ ...q, sourceIds: ["fake"] }])),
    ).toEqual([]);
    expect(
      parseRecall(JSON.stringify([{ ...q, passage: "invented" }])),
    ).toEqual([]);
  });
  it("schedules from user rating and adjusts later successful reviews", () => {
    const q = createRecall(brief, undefined, now)[0];
    const next = scheduleRecall(q, "Got it", now);
    expect(next.interval).toBe(7);
    expect(next.due).toBe("2026-10-16T12:00:00.000Z");
    expect(scheduleRecall(next, "Easy", now).interval).toBe(14);
    expect(scheduleRecall(next, "Review again", now).interval).toBe(1);
  });
});
