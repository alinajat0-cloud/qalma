import { topics } from "./catalog";
import { posts, collections, people } from "./demo";
export type SearchResult = {
  id: string;
  kind: string;
  title: string;
  detail: string;
  href: string;
  terms: string;
};
export const searchIndex: SearchResult[] = [
  ...topics.map((t) => ({
    id: `topic-${t.slug}`,
    kind: "Topics",
    title: t.title,
    detail: t.category,
    href: `/explore/${t.slug}`,
    terms: `${t.description} ${t.category} ${t.slug}`,
  })),
  ...posts.map((p) => ({
    id: p.id,
    kind:
      p.type === "essay"
        ? "Essays"
        : p.type === "story"
          ? "Stories"
          : "Discussions",
    title: p.title,
    detail: `${p.category} · Community writing`,
    href: `/community/${p.id}`,
    terms: `${p.excerpt} ${p.topic} ${p.author}`,
  })),
  ...collections.map((c) => ({
    id: `collection-${c.id}`,
    kind: "Collections",
    title: c.title,
    detail: `${c.items.length} items · Reader collection`,
    href: `/collections/${c.id}`,
    terms: c.description + " " + c.items.map((i) => i.label).join(" "),
  })),
  ...people.map((p) => ({
    id: `person-${p.id}`,
    kind: "People",
    title: p.name,
    detail: p.interest,
    href: `/profile/${p.id}`,
    terms: `${p.bio} ${p.handle} ${p.id === "yusuf" ? "qadr kasb free will" : ""}`,
  })),
  {
    id: "quran-54-49",
    kind: "Sources",
    title: "Qur’an 54:49 · Al-Qamar",
    detail: "Qur’an reference · Text and translations at Quran.com",
    href: "https://quran.com/54/49",
    terms: "qadr divine decree primary source quran",
  },
  {
    id: "causation",
    kind: "Sources",
    title: "Causation in Arabic and Islamic Thought",
    detail: "Academic overview · Stanford Encyclopedia of Philosophy",
    href: "https://plato.stanford.edu/entries/arabic-islamic-causation/",
    terms: "qadr kasb ashari mutazili free will theology scholars books",
  },
];
export function searchQalma(query: string) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex.filter((r) =>
    terms.every((term) =>
      `${r.title} ${r.detail} ${r.terms}`.toLocaleLowerCase().includes(term),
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
