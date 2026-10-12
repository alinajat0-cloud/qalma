import { glossary, type GlossaryTerm } from "../learning/glossary";
import { z } from "zod";
import { briefs, getSources } from "../content/corpus";
import type { Brief } from "../content/types";
export const questionSchema = z.object({
  id: z.string(),
  briefId: z.string(),
  topic: z.string(),
  kind: z.enum([
    "Recall",
    "Explanation",
    "Comparison",
    "Application",
    "Source awareness",
  ]),
  prompt: z.string(),
  passage: z.string(),
  sourceIds: z.array(z.string()).min(1),
  due: z.string().datetime(),
  reviews: z.number().int().min(0),
  interval: z.number().min(0),
});
export type RecallQuestion = z.infer<typeof questionSchema>;
export type Rating = "Review again" | "Almost" | "Got it" | "Easy";
const hash = (text: string) =>
  Array.from(text).reduce(
    (n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619),
    2166136261,
  ) >>> 0;
export function createRecall(
  brief: Brief,
  highlight?: string,
  now = new Date(),
): RecallQuestion[] {
  const selected = highlight?.trim();
  const sections = selected
    ? [
        ...brief.sections,
        {
          label: "60-second overview",
          text: brief.overview,
          sourceIds: brief.sourceIds,
        },
        { label: "Key ideas", text: brief.why, sourceIds: brief.sourceIds },
      ].filter((s) => s.text.includes(selected))
    : brief.sections;
  if (selected && (selected.length < 25 || !sections.length)) return [];
  const first = sections[0];
  if (!first) return [];
  const make = (
    kind: RecallQuestion["kind"],
    prompt: string,
    passage: string,
    sourceIds: string[],
  ): RecallQuestion => ({
    id: `${brief.id}-${hash(kind + passage)}`,
    briefId: brief.id,
    topic: brief.topic,
    kind,
    prompt,
    passage,
    sourceIds: [...new Set(sourceIds)],
    due: now.toISOString(),
    reviews: 0,
    interval: 0,
  });
  const passage = selected ?? first.text;
  const questions = [
    make(
      "Explanation",
      `In your own words, explain the central claim in “${first.label}”. What distinction does the passage ask you to preserve?`,
      passage,
      first.sourceIds,
    ),
    make(
      "Source awareness",
      `Which source or perspective supports this passage in “${brief.title}”, and what would you need to check before treating it as a general conclusion?`,
      passage,
      first.sourceIds,
    ),
  ];
  if (selected) return questions;
  const second = sections[1] ?? first;
  questions.splice(
    1,
    0,
    make(
      "Recall",
      `What is the main point of “${second.label}”? Reconstruct it without looking at the reading.`,
      second.text,
      second.sourceIds,
    ),
  );
  if (sections.length > 1)
    questions.push(
      make(
        "Comparison",
        `Compare “${first.label}” with “${second.label}”. What does each contribute to the question? Avoid treating them as identical.`,
        `${first.label}: ${first.text}\n\n${second.label}: ${second.text}`,
        [...first.sourceIds, ...second.sourceIds],
      ),
    );
  const last = sections.at(-1)!;
  questions.push(
    make(
      "Application",
      `Someone asks “${brief.prompt}”. Using “${last.label}”, explain what you can support and what the passage leaves unresolved.`,
      last.text,
      last.sourceIds,
    ),
  );
  return questions;
}
export function createTermRecall(
  term: GlossaryTerm,
  now = new Date(),
): RecallQuestion[] {
  const passage = `${term.title} (${term.arabic}), root ${term.root}: ${term.literal}. ${term.meaning}`;
  return [
    {
      id: `term-${term.id}-${hash(passage)}`,
      briefId: `glossary-${term.id}`,
      topic: term.topics[0],
      kind: "Explanation",
      prompt: `Explain ${term.title} in your own words. How does its literal meaning relate to its contextual use?`,
      passage,
      sourceIds: term.sourceIds,
      due: now.toISOString(),
      reviews: 0,
      interval: 0,
    },
  ];
}
export function groundedQuestion(q: RecallQuestion): boolean {
  if (q.briefId.startsWith("glossary-")) {
    const term = glossary.find((t) => `glossary-${t.id}` === q.briefId);
    return (
      !!term &&
      createTermRecall(term).some(
        (item) =>
          item.id === q.id &&
          item.prompt === q.prompt &&
          item.topic === q.topic &&
          item.passage === q.passage &&
          item.sourceIds.join() === q.sourceIds.join(),
      )
    );
  }
  const b = briefs.find((b) => b.id === q.briefId);
  if (
    !b ||
    b.topic !== q.topic ||
    !q.sourceIds.every((id) => b.sourceIds.includes(id))
  )
    return false;
  return (
    createRecall(b).some(
      (item) =>
        item.id === q.id &&
        item.prompt === q.prompt &&
        item.passage === q.passage &&
        item.sourceIds.join() === q.sourceIds.join(),
    ) ||
    createRecall(b, q.passage).some(
      (item) =>
        item.id === q.id &&
        item.prompt === q.prompt &&
        item.sourceIds.join() === q.sourceIds.join(),
    )
  );
}
export function parseRecall(value: string): RecallQuestion[] {
  try {
    const result = z
      .array(questionSchema)
      .max(500)
      .safeParse(JSON.parse(value));
    return result.success ? result.data.filter(groundedQuestion) : [];
  } catch {
    return [];
  }
}
const tokens = (value: string) =>
  [...new Set(value.toLowerCase().match(/[a-z]{5,}/g) ?? [])].filter(
    (t) =>
      ![
        "their",
        "there",
        "which",
        "about",
        "these",
        "those",
        "would",
        "should",
        "source",
        "sources",
        "reading",
        "rather",
        "matters",
        "accounts",
        "discusses",
        "connects",
        "linked",
        "presents",
        "alongside",
        "every",
        "needs",
        "named",
        "using",
        "together",
      ].includes(t),
  );
export function recallFeedback(
  q: RecallQuestion,
  response: string,
  unknown = false,
) {
  if (!groundedQuestion(q))
    throw new Error("The exercise no longer matches the reading.");
  if (!response.trim() && !unknown)
    throw new Error("Make an attempt or choose I don’t know first.");
  const authorWords = tokens(
    getSources(q.sourceIds)
      .map((source) => source.author)
      .join(" "),
  );
  const terms = tokens(q.passage).filter((term) => !authorWords.includes(term)),
    used = tokens(response);
  const matched = terms.filter((t) => used.includes(t));
  const missed = (q.passage.match(/[^.!?]+[.!?]?/g) ?? [q.passage])
    .filter((sentence) => {
      const concepts = tokens(sentence).filter(
        (term) => !authorWords.includes(term),
      );
      return (
        concepts.length &&
        concepts.filter((term) => used.includes(term)).length /
          concepts.length <
          0.35
      );
    })
    .slice(0, 2);
  return {
    right: matched.length
      ? `You referred to these ideas from the passage: ${matched.slice(0, 6).join(", ")}. Matching words does not establish that the explanation is correct.`
      : "No shared key terms were detected. A valid paraphrase may use different language; compare it with the passage below.",
    missed: missed.length
      ? `Revisit this part of the source passage: “${missed.join(" ").trim()}” Your answer may already express it differently; compare the meaning.`
      : "The passage’s key terms are present. Check the relationships between them, not just the vocabulary.",
    precise:
      "Check who holds each view, preserve qualifications and distinguish a source’s claim from your own inference. This local reading aid does not grade theological truth.",
    model: q.passage,
    sources: getSources(q.sourceIds),
  };
}
export function scheduleRecall(
  q: RecallQuestion,
  rating: Rating,
  now = new Date(),
): RecallQuestion {
  const base = { "Review again": 1, Almost: 3, "Got it": 7, Easy: 14 }[rating];
  const interval =
    rating === "Review again"
      ? 1
      : rating === "Almost"
        ? 3
        : Math.min(
            90,
            Math.max(
              base,
              Math.round(q.interval * (rating === "Easy" ? 2 : 1.4)),
            ),
          );
  const due = new Date(now);
  due.setDate(due.getDate() + interval);
  return { ...q, due: due.toISOString(), interval, reviews: q.reviews + 1 };
}
