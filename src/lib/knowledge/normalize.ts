import { normalizeTerm } from "../learning/glossary";
export function normalize(text: string) {
  return normalizeTerm(text)
    .replace(/[‘`]/g, "")
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b(qadr|kadar)\b/g, "qadar")
    .replace(/\b(haj)\b/g, "hajj")
    .replace(/\b(umra)\b/g, "umrah")
    .replace(/\b(wudhu)\b/g, "wudu")
    .replace(/\b(madhab|madhabs|madhhabs)\b/g, "madhhab")
    .replace(/\b(hadeeth)\b/g, "hadith")
    .replace(/\b(bid ah|bid a|bida)\b/g, "bidah");
}
const stop = new Set(
  "what is the a an does do how why of in and about between difference say islam islamic who was happened ideas through did are there four people themselves before after where when mean means".split(
    " ",
  ),
);
export function keywords(text: string) {
  return [
    ...new Set(
      normalize(text)
        .split(" ")
        .filter((w) => w.length > 1 && !stop.has(w)),
    ),
  ];
}
