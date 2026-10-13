import { knowledgeSources } from "../knowledge/catalog";
import type { KnowledgeSource } from "../knowledge/types";
import { provenanceIssues } from "../knowledge/provenance";
import { licensing } from "../knowledge/licensing";
import { duplicateOf } from "../knowledge/deduplicate";
export function sourceReviewAgent(
  source: KnowledgeSource,
  records: KnowledgeSource[] = knowledgeSources,
) {
  const duplicate = duplicateOf(source, records),
    rights = licensing(source);
  const flags = [
    ...provenanceIssues(source),
    ...(source.authority_level > 4
      ? ["Weak authority: do not use as religious grounding"]
      : []),
    ...(!rights.fullText
      ? ["Unclear or restrictive reuse permission; metadata/link only"]
      : []),
    ...(duplicate ? [`Possible duplicate: ${duplicate.id}`] : []),
    ...(source.source_type === "PUBLIC_DISCUSSION"
      ? ["Public discussion is not religious authority"]
      : []),
    ...(/refut|deviant|heretic|sectarian|polemical/i.test(
      `${source.title} ${source.perspective}`,
    )
      ? ["Possible polemical framing; human assessment required"]
      : []),
    ...(source.full_text_available && !source.open_access
      ? ["Conflicting full-text/open-access metadata"]
      : []),
    ...(!source.school.length && !source.tradition.length
      ? ["School/tradition attribution is unknown; do not infer it"]
      : []),
  ];
  return {
    agent: "source-review" as const,
    decision: "human_review_required" as const,
    flags,
    duplicateId: duplicate?.id ?? null,
    rights,
    canAutoPublish: false as const,
  };
}
