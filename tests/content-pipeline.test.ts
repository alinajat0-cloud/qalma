import { describe, it, expect, vi } from "vitest";
import { sources, topics } from "../src/lib/content/corpus";
import { orderByAuthority, canGroundAnswer } from "../src/lib/content/classify";
import { ingestMetadata } from "../src/lib/content/adapters";
import { discoverDOI } from "../src/lib/content/adapters/crossref";
import { duplicateOf } from "../src/lib/content/deduplicate";
import { reusePolicy, validateReuse } from "../src/lib/content/licensing";
import { transition, engagementLabel } from "../src/lib/content/provenance";
import { validateCitations } from "../src/lib/content/summarize";
import { retrieveAnswer } from "../src/lib/content/retrieve";
const source = sources[0];
describe("Evidence and editorial boundaries", () => {
  it("ranks primary evidence before scholarship and excludes discussion from answers", () => {
    const sorted = orderByAuthority([...sources].reverse());
    expect(sorted[0].source_type).toBe("PRIMARY");
    expect(sorted.at(-1)?.source_type).toBe("PUBLIC_DISCUSSION");
    for (const s of sources.filter(
      (s) => s.source_type === "PUBLIC_DISCUSSION",
    ))
      expect(canGroundAnswer(s)).toBe(false);
  });
  it("deduplicates canonical links, DOI forms, and verse identities", () => {
    expect(
      duplicateOf(
        {
          ...source,
          id: "different",
          url: source.url + "?utm_source=test#section",
        },
        [source],
      )?.id,
    ).toBe(source.id);
    const d = { ...source, doi: "10.1234/ABC" };
    expect(
      duplicateOf(
        {
          ...source,
          id: "other",
          url: "https://doi.org/10.1234/abc",
          doi: "https://doi.org/10.1234/abc",
        },
        [d],
      ),
    ).toBe(d);
    const q = sources.find((s) => s.verse)!;
    expect(
      duplicateOf(
        { ...q, id: "alternate", url: "https://quran.com/al-qamar/49" },
        [q],
      ),
    ).toBe(q);
  });
  it("does not equate open access or ND with reuse permission", () => {
    for (const license_type of [
      "unknown",
      "all-rights-reserved",
      "CC BY-NC-ND",
    ] as const) {
      const p = reusePolicy({
        license_type,
        license_url: "https://creativecommons.org/licenses/by-nc-nd/4.0/",
        open_access: true,
      });
      expect(p.fullText).toBe(false);
      expect(p.derivative).toBe(false);
    }
    expect(
      reusePolicy({
        license_type: "CC BY",
        license_url: null,
        open_access: true,
      }).fullText,
    ).toBe(false);
    expect(
      reusePolicy({
        license_type: "CC BY",
        license_url: "https://creativecommons.org/licenses/by/4.0/",
        open_access: true,
      }).fullText,
    ).toBe(true);
  });
  it("refuses hadith text without rights and grades without graders", () => {
    const hadith = {
      collection: "Test",
      number: "1",
      book: null,
      arabic: null,
      translation: null,
      grading: "sahih",
      grader: null,
      source_url: "https://sunnah.com/bukhari:1",
    };
    expect(() => validateReuse({ ...source, hadith }, "metadata")).toThrow(
      /grader/,
    );
    expect(() =>
      validateReuse(
        {
          ...source,
          hadith: { ...hadith, grading: null, translation: "Unlicensed" },
        },
        "metadata",
      ),
    ).toThrow(/rights/);
  });
  it("forces incoming metadata to pending review and blocks unapproved hosts", () => {
    expect(ingestMetadata({ ...source, state: "published" }).source.state).toBe(
      "pending_review",
    );
    for (const url of [
      "https://localhost/test",
      "https://169.254.169.254/",
      "https://plato.stanford.edu.evil.example/",
      "http://plato.stanford.edu/",
    ])
      expect(() => ingestMetadata({ ...source, url })).toThrow();
    expect(ingestMetadata(source, [source]).duplicate).toBe(true);
  });
  it("requires a review at approval and cannot publish directly from a draft", () => {
    expect(() =>
      transition({ ...source, state: "draft" }, "published"),
    ).toThrow();
    expect(() => transition(source, "approved")).toThrow(/Human/);
    const approved = transition(source, "approved", {
      reviewerId: "human-editor",
      reviewedAt: "2026-10-08",
      decision: "approved",
      note: "Checked attribution and claims",
    });
    expect(transition(approved, "published").state).toBe("published");
  });
  it("requires external provenance instead of rebranding it as native activity", () => {
    expect(engagementLabel("external", "Reddit")).toContain(
      "no Qalma engagement",
    );
    expect(() => engagementLabel("external")).toThrow();
    expect(engagementLabel("qalma")).toBe("Qalma community");
  });
  it("fails closed on missing citations and unsupported queries", () => {
    expect(() =>
      validateCitations(
        [{ label: "Claim", text: "Text", sourceIds: ["fabricated"] }],
        [source],
      ),
    ).toThrow();
    expect(() =>
      validateCitations(
        [{ label: "Claim", text: "Text", sourceIds: [] }],
        [source],
      ),
    ).toThrow();
    expect(
      retrieveAnswer("What is the exact date of the next eclipse?").sources,
    ).toEqual([]);
    expect(retrieveAnswer("Is my mortgage halal?").personal).toBe(true);
  });
  it("only returns existing high-authority citations for every curated topic", () => {
    for (const t of topics) {
      const a = retrieveAnswer(t.title);
      expect(a.status).toBe("grounded");
      for (const s of a.sources) {
        expect(sources.some((x) => x.id === s.id)).toBe(true);
        expect(canGroundAnswer(s)).toBe(true);
      }
      expect(() => validateCitations(a.sections, a.sources)).not.toThrow();
    }
    expect(
      retrieveAnswer("Compare Ashari and Maturidi free will").topic?.slug,
    ).toBe("free-will-qadr");
  });
  it("retrieves DOI metadata without fetching full text or trusting registered metadata as reviewed", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          message: {
            DOI: "10.1234/test",
            title: ["Example research"],
            publisher: "Publisher",
            author: [{ given: "A", family: "Researcher" }],
            published: { "date-parts": [[2024, 1, 2]] },
          },
        }),
      ),
    );
    const result = await discoverDOI("10.1234/test", [], fetcher);
    expect(result.source.state).toBe("pending_review");
    expect(result.source.verification_status).toBe("unverified");
    expect(result.source.license_type).toBe("unknown");
    expect(fetcher).toHaveBeenCalledOnce();
    await expect(
      discoverDOI("https://localhost", [], fetcher),
    ).rejects.toThrow();
  });
});
