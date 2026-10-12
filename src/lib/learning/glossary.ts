import data from "./glossary.json";
export const glossary = data;
export type GlossaryTerm = (typeof glossary)[number];
export function normalizeTerm(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "")
    .toLowerCase()
    .replace(/[’'ʿʾ-]/g, "")
    .trim();
}
export function findTerm(value: string) {
  const query = normalizeTerm(value);
  return glossary.find((term) =>
    [
      term.id,
      term.title,
      term.arabic,
      term.transliteration,
      ...term.aliases,
    ].some((alias) => normalizeTerm(alias) === query),
  );
}
export function termsIn(value: string) {
  const query = ` ${normalizeTerm(value).replace(/[^\p{L}\p{N} ]/gu, " ")} `;
  return glossary.filter((term) =>
    [term.title, ...term.aliases].some((alias) =>
      query.includes(` ${normalizeTerm(alias)} `),
    ),
  );
}
/** Preserve the prose exactly; only whole, known terms become interactive. */
export function splitTermText(text: string) {
  const aliases = [
    ...new Set(
      glossary.flatMap((t) => [
        t.title,
        t.id,
        t.arabic,
        t.transliteration,
        ...t.aliases,
      ]),
    ),
  ]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}\\p{M}])(${aliases.join("|")})(?![\\p{L}\\p{N}\\p{M}])`,
    "giu",
  );
  return text
    .split(pattern)
    .map((text, i) => ({ text, term: i % 2 ? findTerm(text) : undefined }));
}
