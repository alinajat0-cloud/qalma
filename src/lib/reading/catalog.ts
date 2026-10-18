import data from "../../../packages/learning/reading-editions.json";
import type { ReadingEdition, ReadingSection } from "./types";
export const readingEditions = data as ReadingEdition[];
export function readingEdition(id: string) {
  return readingEditions.find((r) => r.id === id);
}
export function sectionPassage(s: ReadingSection) {
  return `${s.authorArgument}\n\n${s.explanation}\n\n${s.why}`;
}
export function readingWordCount(id: string) {
  const r = readingEdition(id);
  return r
    ? [
        r.introduction,
        ...r.sections.map(sectionPassage),
        r.disagreements,
        r.conclusion,
      ]
        .join(" ")
        .split(/\s+/).length
    : 0;
}
