import type { KnowledgeSource } from "./types";
export function provenanceIssues(s: KnowledgeSource) {
  return [
    !s.author || /unknown|not supplied/i.test(s.author)
      ? "Missing attribution"
      : null,
    !s.provenance ? "Missing provenance" : null,
    s.verification_status !== "metadata_checked"
      ? "Unverified attribution / metadata"
      : null,
    !s.last_verified_at ? "Missing verification date" : null,
  ].filter((x): x is string => !!x);
}
