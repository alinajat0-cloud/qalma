import type { ContentSource } from "./types";
import { canonicalUrl } from "./normalize";
export function duplicateOf(source: ContentSource, existing: ContentSource[]) {
  const doi = (s: ContentSource) =>
    s.doi?.replace(/^https?:\/\/(?:dx\.)?doi.org\//i, "").toLowerCase();
  return existing.find(
    (s) =>
      s.id === source.id ||
      canonicalUrl(s.url) === canonicalUrl(source.url) ||
      (doi(s) && doi(s) === doi(source)) ||
      (s.verse && s.verse === source.verse),
  );
}
