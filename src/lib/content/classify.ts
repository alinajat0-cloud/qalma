import { sourceKinds, type ContentSource, type SourceKind } from "./types";
export const sourceLabels: Record<SourceKind, string> = {
  PRIMARY: "Primary source",
  TRADITIONAL_SCHOLARSHIP: "Traditional scholarship",
  ACADEMIC_SCHOLARSHIP: "Academic scholarship",
  CONTEMPORARY_ISLAMIC_RESEARCH: "Contemporary Islamic research",
  INDEPENDENT_COMMENTARY: "Independent commentary",
  PUBLIC_DISCUSSION: "Public discussion · not religious authority",
  QALMA_COMMUNITY: "Qalma community · not religious authority",
};
// Retrieval order is an evidence category, never an infallibility or popularity score.
export const authority = (kind: SourceKind) => sourceKinds.indexOf(kind) + 1;
export const orderByAuthority = (sources: ContentSource[]) =>
  [...sources].sort(
    (a, b) =>
      authority(a.source_type) - authority(b.source_type) ||
      a.title.localeCompare(b.title),
  );
export const canGroundAnswer = (source: ContentSource) =>
  authority(source.source_type) <= 4 &&
  source.verification_status === "metadata_checked";
