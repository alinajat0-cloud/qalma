import type { ContentSource, Perspective } from "./types";
export function validateCitations(
  sections: Perspective[],
  sources: ContentSource[],
) {
  const ids = new Set(sources.map((s) => s.id));
  for (const section of sections)
    if (
      !section.sourceIds.length ||
      section.sourceIds.some((id) => !ids.has(id))
    )
      throw new Error("Summary contains a missing or nonexistent citation");
  return sections;
}
// Original editorial summaries only. Provider-generated text must pass this gate
// and human review; citation existence alone does not verify a claim.
export function prepareSummary(
  sections: Perspective[],
  sources: ContentSource[],
) {
  return {
    sections: validateCitations(sections, sources),
    state: "pending_review" as const,
  };
}
