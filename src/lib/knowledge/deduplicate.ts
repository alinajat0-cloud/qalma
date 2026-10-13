import { normalize } from "./normalize";
import type { KnowledgeSource } from "./types";
export function duplicateOf(
  source: KnowledgeSource,
  records: KnowledgeSource[],
) {
  const doi = (s: KnowledgeSource) =>
    s.doi
      ?.toLowerCase()
      .replace(/^https?:\/\/(dx\.)?doi.org\//, "")
      .trim();
  return records.find(
    (s) =>
      s.id === source.id ||
      (doi(source) && doi(source) === doi(s)) ||
      s.url === source.url ||
      (normalize(s.title) === normalize(source.title) &&
        normalize(s.author) === normalize(source.author)),
  );
}
