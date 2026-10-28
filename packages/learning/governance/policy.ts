import {
  trustDataSchema,
  type Content,
  type ReviewScope,
  type TrustData,
} from "./schema";

export type PublishingPolicy = {
  betaEnabled: boolean;
  allowRetiredRevisit: boolean;
  specialistScopes: Partial<Record<Content["scope"], ReviewScope[]>>;
  sensitiveScopes: Partial<
    Record<Content["sensitiveTopics"][number], ReviewScope[]>
  >;
  reviewMaxAgeDays?: number;
};
export const publishingPolicy: PublishingPolicy = {
  betaEnabled: true,
  allowRetiredRevisit: false,
  specialistScopes: {
    educational: ["full_lesson"],
    conceptual: ["full_lesson"],
    historical: ["history"],
    legal_overview: ["legal_accuracy"],
  },
  sensitiveScopes: {
    legal: ["legal_accuracy"],
    financial: ["finance", "legal_accuracy"],
    family: ["legal_accuracy"],
    sectarian: ["theology"],
    takfir: ["theology"],
  },
};
export type Blocker = { code: string; contentId: string; referenceId?: string };
const approved = (outcome: string) =>
  outcome === "approved" || outcome === "approved_with_notes";
export function createTrustIndex(data: TrustData) {
  const byId = <T extends { id: string }>(rows: T[]) =>
    new Map(rows.map((r) => [r.id, r]));
  const group = <T>(rows: T[], keys: (r: T) => string[]) => {
    const map = new Map<string, T[]>();
    for (const row of rows)
      for (const key of new Set(keys(row)))
        map.set(key, [...(map.get(key) ?? []), row]);
    return map;
  };
  return {
    data,
    contentById: byId(data.contents),
    sourceById: byId(data.sources),
    claimById: byId(data.claims),
    perspectiveById: byId(data.perspectives),
    disagreementById: byId(data.disagreements),
    reviewerById: byId(data.reviewers),
    snapshotById: byId(data.snapshots),
    reviewById: byId(data.reviews),
    publicationById: byId(data.publications),
    claimsByLesson: group(data.claims, (c) => [c.lessonId]),
    claimsBySource: group(data.claims, (c) =>
      c.evidence.map((e) => e.sourceId),
    ),
    issuesByContent: group(data.issues, (i) => [i.contentId]),
    reviewsByContent: group(data.reviews, (r) => [r.contentId]),
    publicationsByContent: group(data.publications, (p) => [p.contentId]),
  };
}
export type TrustIndex = ReturnType<typeof createTrustIndex>;

export function provenanceBlockers(
  index: TrustIndex,
  content: Content,
): Blocker[] {
  const blockers: Blocker[] = [];
  const add = (code: string, referenceId?: string) =>
    blockers.push({ code, contentId: content.id, referenceId });
  const claims = content.claimIds.map((id) => index.claimById.get(id));
  if (
    !claims.length ||
    !content.requiredClaimKeys.length ||
    content.provenanceState !== "complete"
  )
    add("incomplete_claim_coverage");
  for (const key of content.requiredClaimKeys)
    if (!claims.some((c) => c?.required && c.claimKey === key))
      add("missing_required_claim", key);
  for (const sourceId of content.sourceIds) {
    const source = index.sourceById.get(sourceId);
    if (!source) add("missing_source", sourceId);
    else if (source.status !== "active") add("retired_source", sourceId);
  }
  for (const [i, claim] of claims.entries()) {
    if (
      !claim ||
      claim.lessonId !== content.id ||
      claim.contentVersion !== content.materialVersion
    ) {
      add("invalid_claim_reference", content.claimIds[i]);
      continue;
    }
    if (!claim.evidence.length) add("missing_claim_sources", claim.id);
    if (claim.editorialStatus === "draft")
      add("claim_verification_required", claim.id);
    for (const evidence of claim.evidence) {
      const source = index.sourceById.get(evidence.sourceId);
      if (!source || !content.sourceIds.includes(evidence.sourceId))
        add("missing_source", evidence.sourceId);
      else if (source.status !== "active") add("retired_source", source.id);
      if (
        source?.sourceType === "quran" &&
        (!evidence.locator.surah || !evidence.locator.ayah)
      )
        add("missing_quran_locator", claim.id);
      if (
        source?.sourceType === "hadith_collection" &&
        !evidence.locator.hadithNumber &&
        !evidence.locator.chapter
      )
        add("missing_hadith_locator", claim.id);
    }
    for (const id of claim.perspectiveIds)
      if (!index.perspectiveById.has(id)) add("missing_perspective", id);
    if (claim.framing === "school_specific" && !claim.perspectiveIds.length)
      add("missing_perspective", claim.id);
    if (claim.disagreementId) {
      const d = index.disagreementById.get(claim.disagreementId);
      if (!d) add("missing_disagreement", claim.disagreementId);
      else {
        if (d.criticalUnresolved) add("critical_disagreement", d.id);
        for (const position of d.positions) {
          if (
            !position.sourceIds.length ||
            position.sourceIds.some(
              (id) => index.sourceById.get(id)?.status !== "active",
            )
          )
            add("invalid_disagreement_sources", d.id);
          if (
            position.perspectiveId &&
            !index.perspectiveById.has(position.perspectiveId)
          )
            add("missing_perspective", position.perspectiveId);
        }
      }
    }
  }
  for (const issue of index.issuesByContent.get(content.id) ?? [])
    if (
      issue.status !== "resolved" &&
      ["blocking", "major"].includes(issue.severity)
    )
      add("open_blocking_issue", issue.id);
  return blockers;
}

export function reviewBlockers(
  index: TrustIndex,
  content: Content,
  policy = publishingPolicy,
  now?: Date,
): Blocker[] {
  const blockers: Blocker[] = [];
  const add = (code: string, referenceId?: string) =>
    blockers.push({ code, contentId: content.id, referenceId });
  const reviews = index.reviewsByContent.get(content.id) ?? [];
  const current = reviews.filter(
    (r) => r.contentVersion === content.materialVersion,
  );
  const valid = current.filter(
    (r) =>
      approved(r.outcome) &&
      index.reviewerById.has(r.reviewerId) &&
      r.issueIds.every((id) =>
        index.data.issues.some(
          (i) =>
            i.id === id &&
            i.contentId === content.id &&
            i.status === "resolved",
        ),
      ),
  );
  if (!valid.some((r) => r.kind === "editorial" && r.scope === "full_lesson"))
    add("editorial_review_required");
  const scopes = new Set([
    ...content.requiredSpecialistScopes,
    ...(policy.specialistScopes[content.scope] ?? []),
    ...content.sensitiveTopics.flatMap((t) => policy.sensitiveScopes[t] ?? []),
  ]);
  for (const scope of scopes)
    if (!valid.some((r) => r.kind === "specialist" && r.scope === scope))
      add("specialist_review_required", scope);
  if (reviews.length && !current.length)
    add("review_outdated_by_material_edit");
  for (const review of current) {
    if (!approved(review.outcome)) add("review_changes_required", review.id);
    if (
      policy.reviewMaxAgeDays !== undefined &&
      content.sensitiveTopics.length
    ) {
      if (!now || !Number.isFinite(now.getTime())) add("review_clock_required");
      else if (
        now.getTime() - Date.parse(review.reviewedAt) >
        policy.reviewMaxAgeDays * 86400000
      )
        add("review_freshness_required", review.id);
    }
  }
  return blockers;
}

/** Authoritative production boundary. Caller supplies validated curriculum membership. No LLM or wall clock. */
export function canPublishContent(
  index: TrustIndex,
  contentId: string,
  target: "beta" | "released",
  placementValid: boolean,
  policy = publishingPolicy,
  now?: Date,
) {
  const blockers: Blocker[] = [];
  const add = (code: string) => blockers.push({ code, contentId });
  const content = index.contentById.get(contentId);
  if (!content)
    return {
      eligible: false,
      blockers: [{ code: "missing_content", contentId }],
    };
  if (!placementValid) add("invalid_curriculum_reference");
  if (["planned", "retired"].includes(content.releaseStatus))
    add("invalid_release_transition");
  if (content.releaseStatus === "released" && target === "beta")
    add("invalid_release_transition");
  const parsed = trustDataSchema.safeParse(index.data);
  if (target === "released") {
    if (!parsed.success) add("malformed_trust_data");
    for (const rows of [
      index.data.contents,
      index.data.sources,
      index.data.claims,
      index.data.reviews,
      index.data.reviewers,
      index.data.snapshots,
      index.data.publications,
      index.data.perspectives,
      index.data.disagreements,
      index.data.issues,
    ])
      if (new Set(rows.map((r) => r.id)).size !== rows.length)
        add("duplicate_id");
    blockers.push(
      ...provenanceBlockers(index, content),
      ...reviewBlockers(index, content, policy, now),
    );
    if (
      !["editorial_reviewed", "specialist_reviewed"].includes(
        content.editorialStatus,
      )
    )
      add("editorial_status_required");
  } else {
    if (!policy.betaEnabled) add("beta_disabled");
    // Draft provenance is permitted only by a separate human publication action.
    for (const issue of index.issuesByContent.get(contentId) ?? [])
      if (issue.severity === "blocking" && issue.status !== "resolved")
        blockers.push({
          code: "open_blocking_issue",
          contentId,
          referenceId: issue.id,
        });
  }
  const snapshot = index.data.snapshots.find(
    (s) =>
      s.content.id === contentId &&
      s.content.contentVersion === content.contentVersion &&
      JSON.stringify(s.content) === JSON.stringify(content),
  );
  if (!snapshot) add("versioned_snapshot_required");
  else if (target === "released") {
    const same = (a: unknown, b: unknown) =>
      JSON.stringify(a) === JSON.stringify(b);
    for (const id of content.claimIds)
      if (
        !same(
          snapshot.claims.find((c) => c.id === id),
          index.claimById.get(id),
        )
      )
        add("claim_snapshot_mismatch");
    for (const id of content.sourceIds)
      if (
        !same(
          snapshot.sources.find((s) => s.id === id),
          index.sourceById.get(id),
        )
      )
        add("source_snapshot_mismatch");
    for (const claim of snapshot.claims) {
      for (const id of claim.perspectiveIds)
        if (
          !same(
            snapshot.perspectives.find((p) => p.id === id),
            index.perspectiveById.get(id),
          )
        )
          add("perspective_snapshot_mismatch");
      if (
        claim.disagreementId &&
        !same(
          snapshot.disagreements.find((d) => d.id === claim.disagreementId),
          index.disagreementById.get(claim.disagreementId),
        )
      )
        add("disagreement_snapshot_mismatch");
    }
  }
  return { eligible: !blockers.length, blockers };
}

export function canAccessContent(
  index: TrustIndex,
  id: string,
  environment: "beta" | "production" = "beta",
  purpose: "learn" | "revisit" = "learn",
  placementValid = true,
  policy = publishingPolicy,
) {
  const c = index.contentById.get(id);
  if (!c) return false;
  if (c.releaseStatus === "retired")
    return purpose === "revisit" && policy.allowRetiredRevisit;
  if (
    c.releaseStatus !== "released" &&
    !(c.releaseStatus === "beta" && environment === "beta")
  )
    return false;
  const publication = (index.publicationsByContent.get(id) ?? []).find((p) => {
    const snapshot = index.snapshotById.get(p.snapshotId);
    if (c.releaseStatus === "released") {
      if (!snapshot || JSON.stringify(snapshot.content) !== JSON.stringify(c))
        return false;
      if (
        c.claimIds.some(
          (id) =>
            JSON.stringify(snapshot.claims.find((claim) => claim.id === id)) !==
            JSON.stringify(index.claimById.get(id)),
        )
      )
        return false;
      if (
        c.sourceIds.some(
          (id) =>
            JSON.stringify(
              snapshot.sources.find((source) => source.id === id),
            ) !== JSON.stringify(index.sourceById.get(id)),
        )
      )
        return false;
      if (
        (index.reviewsByContent.get(id) ?? [])
          .filter(
            (r) =>
              r.contentVersion === c.materialVersion && approved(r.outcome),
          )
          .some((r) => !p.reviewIds.includes(r.id))
      )
        return false;
    }
    return (
      p.contentVersion === c.contentVersion &&
      p.releaseStatus === c.releaseStatus &&
      p.humanApproval.actorRef &&
      snapshot?.content.id === id &&
      snapshot.content.contentVersion === c.contentVersion &&
      p.reviewIds.every((reviewId) => {
        const r = index.reviewById.get(reviewId);
        return (
          r?.contentId === id &&
          r.contentVersion === c.materialVersion &&
          approved(r.outcome)
        );
      })
    );
  });
  return (
    !!publication &&
    canPublishContent(index, id, c.releaseStatus, placementValid, policy)
      .eligible
  );
}
