import { trustDataSchema } from "./schema";
import {
  canPublishContent,
  createTrustIndex,
  provenanceBlockers,
} from "./policy";

export function validateTrust(
  input: unknown,
  placementValid: (id: string) => boolean,
) {
  const parsed = trustDataSchema.safeParse(input);
  if (!parsed.success)
    return {
      errors: parsed.error.issues.map(
        (i) => `malformed:${i.path.join(".")}:${i.message}`,
      ),
      warnings: [] as string[],
    };
  const data = parsed.data,
    index = createTrustIndex(data),
    errors: string[] = [],
    warnings: string[] = [];
  for (const [kind, rows] of Object.entries(data))
    if (new Set(rows.map((r) => r.id)).size !== rows.length)
      errors.push(`duplicate_id:${kind}`);
  for (const claim of data.claims) {
    const c = index.contentById.get(claim.lessonId);
    if (!c || !c.claimIds.includes(claim.id))
      errors.push(`orphan_claim:${claim.id}`);
    for (const e of claim.evidence)
      if (!index.sourceById.has(e.sourceId))
        errors.push(`missing_source:${claim.id}:${e.sourceId}`);
    for (const id of claim.perspectiveIds)
      if (!index.perspectiveById.has(id))
        errors.push(`missing_perspective:${claim.id}:${id}`);
    if (
      claim.disagreementId &&
      !index.disagreementById.has(claim.disagreementId)
    )
      errors.push(`missing_disagreement:${claim.id}`);
  }
  for (const d of data.disagreements)
    for (const p of d.positions) {
      if (p.perspectiveId && !index.perspectiveById.has(p.perspectiveId))
        errors.push(`missing_perspective:${d.id}`);
      for (const id of p.sourceIds)
        if (!index.sourceById.has(id))
          errors.push(`missing_disagreement_source:${d.id}:${id}`);
    }
  for (const r of data.reviews) {
    if (!index.reviewerById.has(r.reviewerId))
      errors.push(`missing_reviewer:${r.id}`);
    if (
      !data.snapshots.some(
        (s) =>
          s.content.id === r.contentId &&
          s.content.materialVersion === r.contentVersion,
      )
    )
      errors.push(`missing_reviewed_version:${r.id}`);
    for (const id of r.issueIds)
      if (!data.issues.some((i) => i.id === id && i.contentId === r.contentId))
        errors.push(`invalid_review_issue:${r.id}:${id}`);
  }
  for (const issue of data.issues) {
    if (!index.contentById.has(issue.contentId))
      errors.push(`missing_issue_content:${issue.id}`);
    if (
      issue.claimId &&
      index.claimById.get(issue.claimId)?.lessonId !== issue.contentId
    )
      errors.push(`missing_issue_claim:${issue.id}`);
  }
  for (const p of data.publications) {
    const s = index.snapshotById.get(p.snapshotId);
    if (
      !s ||
      s.content.id !== p.contentId ||
      s.content.contentVersion !== p.contentVersion
    )
      errors.push(`invalid_publication_snapshot:${p.id}`);
    for (const id of p.reviewIds) {
      const r = index.reviewById.get(id);
      if (
        !r ||
        r.contentId !== p.contentId ||
        r.contentVersion !== s?.content.materialVersion
      )
        errors.push(`invalid_publication_review:${p.id}:${id}`);
    }
    if (
      p.supersedesPublicationId &&
      index.publicationById.get(p.supersedesPublicationId)?.contentId !==
        p.contentId
    )
      errors.push(`invalid_superseded_publication:${p.id}`);
  }
  for (const c of data.contents) {
    if (!placementValid(c.id))
      errors.push(`invalid_curriculum_reference:${c.id}`);
    const gaps = provenanceBlockers(index, c);
    (c.editorialStatus === "draft" ? warnings : errors).push(
      ...gaps.map((b) => `${b.code}:${c.id}:${b.referenceId ?? ""}`),
    );
    if (c.releaseStatus === "released")
      errors.push(
        ...canPublishContent(
          index,
          c.id,
          "released",
          placementValid(c.id),
        ).blockers.map((b) => `${b.code}:${c.id}`),
      );
  }
  return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] };
}
