import projection from "./publication-projection.json";
import type { getTrustSummary, getSourceContext } from "./service";
type PublishedContent = {
  contentVersion: string;
  betaAccess: boolean;
  productionAccess: boolean;
  summary: ReturnType<typeof getTrustSummary>;
  sources: NonNullable<ReturnType<typeof getSourceContext>>[];
  claims: { id: string; conceptIds: string[]; sourceIds: string[] }[];
};
const records: Readonly<Record<string, PublishedContent>> =
  projection as unknown as Record<string, PublishedContent>;
/** Generated learner-safe projection. Internal review records never enter the mobile dependency graph. */
export const getPublishedTrust = (id: string) => records[id];
export const canAccessPublishedContent = (
  id: string,
  environment: "beta" | "production" = "beta",
) =>
  environment === "beta"
    ? !!records[id]?.betaAccess
    : !!records[id]?.productionAccess;
export function canUseReviewActivity(
  lessonId: string,
  contentVersion?: string,
) {
  const current = records[lessonId];
  return (
    canAccessPublishedContent(lessonId) &&
    (contentVersion
      ? contentVersion === current.contentVersion
      : current.contentVersion === "stage5-baseline-1")
  );
}
export function getActivityProvenance(
  lessonId: string,
  conceptIds: string[],
  sourceIds: string[],
) {
  const record = records[lessonId];
  return {
    lessonId,
    contentVersion: record?.contentVersion,
    claimIds:
      record?.claims
        .filter((c) => c.conceptIds.some((id) => conceptIds.includes(id)))
        .map((c) => c.id) ?? [],
    sourceIds: sourceIds.filter((id) =>
      record?.sources.some((s) => s?.source.id === id),
    ),
    coverage: record?.summary.sourceGrounded
      ? ("verified" as const)
      : ("pending" as const),
  };
}
