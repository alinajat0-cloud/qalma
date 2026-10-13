import { describe, it, expect } from "vitest";
import { retrieveAnswer } from "../src/lib/content/retrieve";
import { briefs, sources, topics, getSources } from "../src/lib/content/corpus";
import {
  readingEditions,
  readingWordCount,
  sectionPassage,
} from "../src/lib/reading/catalog";
import {
  createRecall,
  groundedQuestion,
  parseRecall,
} from "../src/lib/recall/engine";
import { tutorEvidence, composeTutorFeedback } from "../src/lib/tutor/evaluate";
import {
  glossary,
  findTerm,
  splitTermText,
} from "../src/lib/learning/glossary";
const cases = [
  ["What does the Qur’an say about female rights?", "women-rights"],
  ["Is our fate written for us?", "free-will-qadr"],
  ["What is bid’ah?", "bidah"],
  ["Why are there four madhhabs?", "madhhab"],
  ["What does dhikr mean?", "dhikr"],
  ["Why do Sunni and Shia disagree?", "sunni-shia"],
  ["Did Islam give women inheritance rights?", "inheritance"],
  ["What is Sufism?", "sufism"],
  ["Why do Muslims pray five times a day?", "daily-prayer"],
  ["What happened in Al-Andalus?", "al-andalus"],
  ["Does Islam conflict with science?", "islam-science"],
  ["What is the Islamic position on AI?", "ai-ethics"],
  ["Why do Muslims support Palestine?", "palestine"],
  ["Who was al-Ghazali?", "al-ghazali"],
  ["What is the difference between hadith and sunnah?", "hadith-sunnah"],
  ["What does taqwa actually mean?", "taqwa"],
];
describe("Intent-led grounded Ask", () => {
  it.each(cases)("answers %s", (question, slug) => {
    const result = retrieveAnswer(question, [
      { slug: "quran-translations", score: 0.99 },
    ]);
    expect(result.topic?.slug).toBe(slug);
    expect(result.status).toBe("grounded");
    expect(result.sources.length).toBeGreaterThanOrEqual(2);
    const count = result.shortAnswer!.join(" ").split(/\s+/).length;
    expect(count).toBeGreaterThanOrEqual(150);
    expect(count).toBeLessThanOrEqual(300);
    expect(
      result.sources.every((s) => s.source_type !== "PUBLIC_DISCUSSION"),
    ).toBe(true);
  });
  it("keeps women’s scholarship distinct from women’s rights", () =>
    expect(
      retrieveAnswer("Who were female scholars in Islam?").topic?.slug,
    ).toBe("women-in-islam"));
  it("does not fabricate unknown evidence", () =>
    expect(retrieveAnswer("How do I fix my washing machine?").status).toBe(
      "insufficient",
    ));
});
describe("Substantial readings and rights", () => {
  it.each(readingEditions.map((r) => [r.id, r] as const))(
    "grounds every section in %s",
    (id, r) => {
      expect(readingWordCount(id)).toBeGreaterThan(450);
      expect(r.mode).toBe("qalma-edition");
      expect(r.rights.note).toContain("not a reproduction");
      expect(briefs.some((b) => b.id === id)).toBe(true);
      r.sections.forEach((s) => {
        expect(getSources(s.sourceIds)).toHaveLength(s.sourceIds.length);
        expect(s.concepts.length).toBeGreaterThan(0);
        expect(s.explanation).not.toBe(s.authorArgument);
      });
      r.terms.forEach((term) => expect(findTerm(term), term).toBeTruthy());
    },
  );
  it("preserves canonical questions and rejects altered prompts", () => {
    const b = briefs.find((b) => b.id === "hadith-preservation")!;
    const questions = createRecall(b);
    expect(questions.length).toBeGreaterThanOrEqual(4);
    expect(questions.length).toBeLessThanOrEqual(6);
    questions.forEach((q) => expect(groundedQuestion(q)).toBe(true));
    expect(
      parseRecall(
        JSON.stringify([{ ...questions[0], prompt: "Invent a ruling" }]),
      ),
    ).toEqual([]);
    const selected = readingEditions.find((r) => r.id === b.id)!.sections[0]
      .explanation;
    expect(createRecall(b, selected).length).toBeGreaterThan(0);
  });
});
describe("Semantic tutor feedback", () => {
  const q = createRecall(
    briefs.find((b) => b.id === "hadith-preservation")!,
  )[0];
  const evidence = tutorEvidence(q);
  it("uses authored concepts from the reading", () => {
    expect(evidence.ideas[0].statement).toContain(
      "oral teaching and written texts",
    );
    expect(evidence.context).toBe(
      sectionPassage(
        readingEditions.find((r) => r.id === q.briefId)!.sections[0],
      ),
    );
  });
  it("accepts paraphrase meaning using model inference, not word overlap", () => {
    const result = composeTutorFeedback(
      evidence,
      "Books weren’t passed on only by copying them. Teachers also read them aloud and students learned through both methods.",
      evidence.ideas.map(() => ({
        entailment: 0.979,
        contradiction: 0.001,
        neutral: 0.02,
      })),
    );
    expect(result.understood).toHaveLength(evidence.ideas.length);
    expect(result.summary).toContain("central ideas");
    expect(result.strongerAnswer).toBe(q.passage);
  });
  it("points a contradiction back to the precise source idea", () => {
    const result = composeTutorFeedback(
      evidence,
      "Oral teaching disappeared",
      evidence.ideas.map(() => ({
        entailment: 0.001,
        contradiction: 0.998,
        neutral: 0.001,
      })),
    );
    expect(result.corrections.length).toBeGreaterThan(0);
    expect(result.corrections[0]).toContain(evidence.ideas[0].explanation);
    expect(result.understood).toEqual([]);
  });
  it("does not call uncertainty a misconception", () =>
    expect(
      composeTutorFeedback(
        evidence,
        "A vague answer",
        evidence.ideas.map(() => ({
          entailment: 0.1,
          contradiction: 0.1,
          neutral: 0.8,
        })),
      ).corrections,
    ).toEqual([]));
  it("honestly handles unavailable and malformed scores", () => {
    expect(composeTutorFeedback(evidence, "My answer", null).mode).toBe(
      "self-review",
    );
    expect(
      composeTutorFeedback(
        evidence,
        "My answer",
        evidence.ideas.map(() => ({
          entailment: 1,
          contradiction: 1,
          neutral: 1,
        })),
      ).mode,
    ).toBe("self-review");
  });
  it("does not infer retention from copied text", () =>
    expect(
      composeTutorFeedback(
        evidence,
        evidence.context,
        evidence.ideas.map(() => ({
          entailment: 0.98,
          contradiction: 0.01,
          neutral: 0.01,
        })),
      ).assessed,
    ).toBe(0));
});
describe("Glossary graph", () => {
  it("resolves all references and relations", () =>
    glossary.forEach((t) => {
      t.sourceIds.forEach((id) =>
        expect(
          sources.some((s) => s.id === id),
          id,
        ).toBe(true),
      );
      t.related.forEach((id) => expect(findTerm(id), id).toBeTruthy());
      t.topics.forEach((slug) =>
        expect(
          topics.some((t) => t.slug === slug),
          slug,
        ).toBe(true),
      );
    }));
  it("recognises transliteration and avoids matching inside words", () => {
    expect(findTerm("hadeeth")?.id).toBe("hadith");
    expect(findTerm("wuḍūʾ")?.id).toBe("wudu");
    expect(splitTermText("Salah and wudu").filter((s) => s.term)).toHaveLength(
      2,
    );
    expect(splitTermText("imagination").some((s) => s.term)).toBe(false);
  });
});
