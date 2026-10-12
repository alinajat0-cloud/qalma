import { dailyItems } from "./learning/daily";
import { glossary } from "./learning/glossary";
import {
  topics,
  sources,
  briefs,
  readingPaths,
  authors,
  prompts,
} from "./content/corpus";
export type SearchResult = {
  id: string;
  kind: string;
  title: string;
  detail: string;
  href: string;
  terms: string;
};
export const searchIndex: SearchResult[] = [
  ...dailyItems.map((d) => ({
    id: `daily-${d.id}`,
    kind: "Daily",
    title: d.title,
    detail: d.source,
    href: d.href,
    terms: d.context,
  })),
  ...glossary.map((t) => ({
    id: `term-${t.id}`,
    kind: "Glossary",
    title: t.title,
    detail: t.literal,
    href: `/glossary/${t.id}`,
    terms: `${t.arabic} ${t.meaning} ${t.aliases.join(" ")}`,
  })),
  ...topics.map((t) => ({
    id: `topic-${t.slug}`,
    kind: "Topics",
    title: t.title,
    detail: t.category,
    href: `/explore/${t.slug}`,
    terms: `${t.description} ${t.aliases.join(" ")}`,
  })),
  ...briefs.map((b) => ({
    id: `brief-${b.id}`,
    kind: "Briefs",
    title: b.title,
    detail: b.type,
    href: `/briefs/${b.id}`,
    terms: `${b.overview} ${b.topic}`,
  })),
  ...sources.map((s) => ({
    id: s.id,
    kind: "Sources",
    title: s.title,
    detail: `${s.author} · ${s.perspective_label}`,
    href: `/sources/${s.id}`,
    terms: `${s.topics.join(" ")} ${s.institution} ${s.doi ?? ""}`,
  })),
  ...readingPaths.map((p) => ({
    id: `collection-${p.id}`,
    kind: "Collections",
    title: p.title,
    detail: p.description,
    href: `/collections/${p.id}`,
    terms: p.topics.join(" "),
  })),
  ...authors.map((a) => ({
    id: `author-${a.id}`,
    kind: "Authors",
    title: a.name,
    detail: "Author of linked scholarship · not a Qalma account",
    href: `/profile/${a.id}`,
    terms: a.sourceIds
      .map((id) => sources.find((s) => s.id === id)?.topics.join(" "))
      .join(" "),
  })),
  ...prompts.map((p) => ({
    id: `question-${p.id}`,
    kind: "Questions",
    title: p.question,
    detail: "Qalma discussion prompt · no replies invented",
    href: `/briefs/${p.id}#discussion`,
    terms: p.topic,
  })),
  ...topics.map((t) => ({
    id: `answer-${t.slug}`,
    kind: "Answers",
    title: `Reading map: ${t.title}`,
    detail: "Retrieval from the curated corpus",
    href: `/ask?q=${encodeURIComponent(t.title)}`,
    terms: t.aliases.join(" "),
  })),
];
export function normalizeSearch(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'ʿʾ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function searchQalma(query: string) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex.filter((r) =>
    terms.every((t) =>
      normalizeSearch(`${r.title} ${r.detail} ${r.terms}`).includes(t),
    ),
  );
}
export function isSafeSource(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}
export function needsSource(kind: string, text: string) {
  return (
    kind === "claim" ||
    /\b(qur.?an says|hadith says|is haram|is obligatory|all scholars|historically proven)\b/i.test(
      text,
    )
  );
}
