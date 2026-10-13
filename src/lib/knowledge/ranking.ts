import type { KnowledgeSource, KnowledgeFilters } from "./types";
export function matchesSource(s: KnowledgeSource, f: KnowledgeFilters) {
  return (
    s.source_type !== "PUBLIC_DISCUSSION" &&
    s.verification_status === "metadata_checked" &&
    (!f.category || s.source_type === f.category) &&
    (!f.tradition ||
      s.tradition.includes(f.tradition) ||
      s.genre === "Qur’an") &&
    (!f.school || s.school.includes(f.school) || s.genre === "Qur’an")
  );
}
export function authorityBoost(
  sources: KnowledgeSource[],
  historical: boolean,
) {
  return Math.max(
    0,
    ...sources.map((s) =>
      historical
        ? s.source_type === "ACADEMIC"
          ? 1.5
          : 0.3
        : s.source_type === "PRIMARY"
          ? 1.5
          : s.source_type === "TRADITIONAL"
            ? 1.2
            : 0.6,
    ),
  );
}
