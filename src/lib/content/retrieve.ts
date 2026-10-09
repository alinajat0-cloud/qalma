import { topics, briefs, getSources } from "./corpus";
import { canGroundAnswer } from "./classify";
import { validateCitations } from "./summarize";
import type { Topic, Perspective, ContentSource } from "./types";
import { normalizeQuestion as clean, conceptAliases } from "./ontology";
export type CorpusAnswer = {
  status: "grounded" | "insufficient";
  topic: Topic | null;
  sections: Perspective[];
  sources: ContentSource[];
  note: string;
  personal: boolean;
  related: Topic[];
};
export function retrieveAnswer(
  question: string,
  semantic?: { slug: string; score: number }[],
): CorpusAnswer {
  const q = clean(question);
  const personal =
    /\b(my|i|me)\b.*\b(mortgage|divorce|marriage|investment|haram|halal|fatwa|ruling|loan)\b|\b(fatwa|is it halal|is it haram)\b/i.test(
      q,
    );
  const ranked = topics
    .map((topic) => ({
      topic,
      score:
        [
          topic.title,
          ...topic.aliases,
          ...(conceptAliases[topic.slug] ?? []),
        ].reduce((score, a) => {
          const alias = clean(a);
          return (
            score +
            (alias && ` ${q} `.includes(` ${alias} `)
              ? alias.split(" ").length * 3
              : 0)
          );
        }, 0) +
        ((semantic?.find((hit) => hit.slug === topic.slug)?.score ?? 0) >= 0.42
          ? semantic!.find((hit) => hit.slug === topic.slug)!.score * 6
          : 0),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  const topic = ranked[0]?.topic;
  if (!topic)
    return {
      status: "insufficient",
      topic: null,
      sections: [],
      sources: [],
      note: "I don’t have enough grounded material to answer this question. Try a named topic below, or search the source catalogue. No answer or citation has been invented.",
      personal,
      related: topics.slice(0, 3),
    };
  const b =
    briefs.find(
      (b) => b.topic === topic.slug && b.type !== "From the Wider Discussion",
    ) ?? briefs.find((b) => b.topic === topic.slug)!;
  const sources = getSources(b.sourceIds).filter(canGroundAnswer);
  const ids = new Set(sources.map((s) => s.id));
  const sections = b.sections.filter((s) =>
    s.sourceIds.every((id) => ids.has(id)),
  );
  if (!sections.length)
    return {
      status: "insufficient",
      topic: null,
      sections: [],
      sources: [],
      note: "The matching material is discussion rather than sufficient scholarly evidence. Please inspect the original source or choose another topic.",
      personal,
      related: ranked.slice(0, 3).map((r) => r.topic),
    };
  validateCitations(sections, sources);
  return {
    status: "grounded",
    topic,
    sections,
    sources,
    note: "Retrieved reading map, composed from the linked editorial summaries. It may not resolve every part of your question. No live AI, generated scripture, or personal ruling. Specialist review of the summaries is pending.",
    personal,
    related: ranked.slice(1, 4).map((r) => r.topic),
  };
}
