import baseline from "./baseline.json";
import {
  trustDataSchema,
  type TrustData,
  type EditorialStatus,
} from "./schema";
import {
  createTrustIndex,
  canAccessContent,
  canPublishContent,
  provenanceBlockers,
  reviewBlockers,
  publishingPolicy,
  type PublishingPolicy,
} from "./policy";

export const trustData = trustDataSchema.parse(baseline);
export const trustIndex = createTrustIndex(trustData);
export const getClaim = (id: string, index = trustIndex) =>
  index.claimById.get(id);
export const getClaimsForLesson = (id: string, index = trustIndex) =>
  index.claimsByLesson.get(id) ?? [];
export const getSourcesForClaim = (id: string, index = trustIndex) =>
  getClaim(id, index)?.evidence.map((e) => ({
    ...e,
    source: index.sourceById.get(e.sourceId),
  })) ?? [];
export const getClaimsForSource = (id: string, index = trustIndex) =>
  index.claimsBySource.get(id) ?? [];
export const getPerspectivesForClaim = (id: string, index = trustIndex) =>
  getClaim(id, index)
    ?.perspectiveIds.map((id) => index.perspectiveById.get(id))
    .filter(Boolean) ?? [];
export const getDisagreement = (id: string, index = trustIndex) =>
  index.disagreementById.get(id);
export const getOpenIssues = (id: string, index = trustIndex) =>
  (index.issuesByContent.get(id) ?? []).filter((i) => i.status !== "resolved");
export const getSpecialistReviews = (id: string, index = trustIndex) =>
  (index.reviewsByContent.get(id) ?? []).filter((r) => r.kind === "specialist");
export const getPublicationStatus = (id: string, index = trustIndex) =>
  index.contentById.get(id)?.releaseStatus ?? "planned";
export function getSourceDependents(id: string, index = trustIndex) {
  return {
    claimIds: getClaimsForSource(id, index).map((c) => c.id),
    lessonIds: index.data.contents
      .filter(
        (c) =>
          c.sourceIds.includes(id) ||
          getClaimsForSource(id, index).some(
            (claim) => claim.lessonId === c.id,
          ),
      )
      .map((c) => c.id),
    publicationIds: index.data.publications
      .filter((p) =>
        index.snapshotById.get(p.snapshotId)?.sources.some((s) => s.id === id),
      )
      .map((p) => p.id),
  };
}
/** Explicit projection: never include reviewer IDs, internal notes, issues or audit data. */
export function getTrustSummary(id: string, index = trustIndex) {
  const content = index.contentById.get(id);
  const grounded =
    !!content &&
    content.editorialStatus !== "draft" &&
    !provenanceBlockers(index, content).length;
  const reviewed =
    grounded &&
    content?.editorialStatus === "specialist_reviewed" &&
    !reviewBlockers(index, content).length;
  const sourceCount =
    content?.sourceIds.filter((id) => index.sourceById.has(id)).length ?? 0;
  return {
    releaseStatus: content?.releaseStatus ?? "planned",
    editorialStatus: content?.editorialStatus ?? "draft",
    sourceGrounded: grounded,
    specialistReviewed: !!reviewed,
    sourceCount,
    hasRelevantDisagreement:
      !!content?.contextualDisagreementNote ||
      getClaimsForLesson(id, index).some((c) => !!c.disagreementId),
    label:
      content?.releaseStatus === "retired"
        ? "Retired lesson"
        : reviewed
          ? "Specialist reviewed"
          : content?.releaseStatus === "beta"
            ? "Beta lesson"
            : "Lesson context",
    description: reviewed
      ? "Specialist review covers this material version."
      : grounded
        ? "Grounded in cited sources. Specialist review is pending."
        : "Sources are included. Specialist review is still pending.",
  };
}
export function getSourceContext(
  lessonId: string,
  sourceId: string,
  index = trustIndex,
) {
  const source = index.sourceById.get(sourceId);
  if (!source || !index.contentById.get(lessonId)?.sourceIds.includes(sourceId))
    return null;
  return {
    source: {
      id: source.id,
      title: source.title,
      author: source.author,
      sourceType: source.sourceType,
      status: source.status,
      url: source.url,
    },
    relationships: getClaimsForLesson(lessonId, index).flatMap((c) =>
      c.evidence
        .filter((e) => e.sourceId === sourceId)
        .map((e) => ({
          claimId: c.id,
          claim: c.text,
          role: e.role,
          locator: e.locator,
          context: e.context,
          verified: c.editorialStatus !== "draft",
        })),
    ),
    note: "A listed source does not support every claim in a lesson.",
  };
}
export function getPermittedKnowledgeContext(
  {
    lessonId,
    conceptId,
    questionContext,
  }: {
    lessonId: string;
    conceptId: string;
    questionContext?: "educational" | "personal_ruling";
  },
  index = trustIndex,
) {
  const c = index.contentById.get(lessonId);
  if (
    !c ||
    questionContext === "personal_ruling" ||
    !canAccessContent(index, lessonId) ||
    !getTrustSummary(lessonId, index).sourceGrounded
  )
    return {
      allowed: false,
      claims: [],
      reason: "No approved knowledge within this educational scope.",
    };
  // Source-grounded claims are eligible only if the whole current claim inventory passes provenance checks.
  const claims = getClaimsForLesson(lessonId, index)
    .filter(
      (claim) =>
        claim.conceptIds.includes(conceptId) &&
        claim.editorialStatus !== "draft",
    )
    .map((claim) => ({
      id: claim.id,
      text: claim.text,
      framing: claim.framing,
      editorialStatus: claim.editorialStatus,
      evidence: getSourcesForClaim(claim.id, index).map((e) => ({
        role: e.role,
        locator: e.locator,
        context: e.context,
        source: e.source && {
          id: e.source.id,
          title: e.source.title,
          author: e.source.author,
          sourceType: e.source.sourceType,
        },
      })),
      perspectives: getPerspectivesForClaim(claim.id, index).map((p) => ({
        id: p!.id,
        name: p!.name,
      })),
      disagreementContext: claim.disagreementId
        ? (() => {
            const d = getDisagreement(claim.disagreementId!, index);
            return d && !d.criticalUnresolved
              ? {
                  id: d.id,
                  learnerNote: d.learnerNote ?? "",
                  positions: d.positions.map((p) => ({
                    label: p.label,
                    summary: p.summary,
                    sourceIds: p.sourceIds,
                    perspectiveId: p.perspectiveId,
                  })),
                }
              : undefined;
          })()
        : undefined,
      disagreement: claim.disagreementId
        ? getDisagreement(claim.disagreementId, index)?.learnerNote
        : undefined,
    }));
  return {
    allowed: claims.length > 0,
    claims,
    scope: c.scope,
    reason: "Educational explanation only; personal rulings are outside scope.",
  };
}

export function editorialQueue(index = trustIndex) {
  return {
    needsProvenance: index.data.contents
      .filter((c) => provenanceBlockers(index, c).length)
      .map((c) => c.id),
    blockingIssues: index.data.issues.filter(
      (i) => i.status !== "resolved" && i.severity === "blocking",
    ),
    groundedAwaitingReview: index.data.contents
      .filter((c) => c.editorialStatus === "source_grounded")
      .map((c) => c.id),
    staleReviews: index.data.reviews
      .filter(
        (r) =>
          r.contentVersion !==
          index.contentById.get(r.contentId)?.materialVersion,
      )
      .map((r) => r.id),
  };
}
export function riskyLanguageWarnings(text: string) {
  return [
    ...text.matchAll(
      /\b(all scholars(?: agree)?|Islam says|Islam teaches that|there is no disagreement|the correct view|the Islamic position is)\b/gi,
    ),
  ].map((m) => ({
    phrase: m[0],
    offset: m.index,
    reason: "Check scope and evidence; do not infer consensus.",
  }));
}

/** Pure editorial transaction. A server/admin caller must authenticate the human; never expose as an AI tool. */
export function transitionEditorial(
  data: TrustData,
  id: string,
  target: EditorialStatus,
  action: { actorRef: string; at: string; human: true },
  policy = publishingPolicy,
) {
  if (action.human !== true || !action.actorRef.trim())
    throw new Error("Explicit human editorial action required");
  const next = structuredClone(data),
    index = createTrustIndex(next),
    c = index.contentById.get(id);
  if (!c) throw new Error("Missing content");
  const ranks = [
    "draft",
    "source_grounded",
    "editorial_reviewed",
    "specialist_reviewed",
  ];
  if (ranks.indexOf(target) > ranks.indexOf(c.editorialStatus) + 1)
    throw new Error("Editorial stages cannot be skipped");
  if (target !== "draft" && provenanceBlockers(index, c).length)
    throw new Error("Provenance verification required");
  if (
    target === "editorial_reviewed" &&
    reviewBlockers(index, c, {
      ...policy,
      specialistScopes: {},
      sensitiveScopes: {},
    }).some((b) => b.code !== "specialist_review_required")
  )
    throw new Error("Editorial review required");
  if (
    target === "specialist_reviewed" &&
    reviewBlockers(index, c, policy).length
  )
    throw new Error("Current specialist review required");
  next.audit.push({
    id: `${id}:editorial:${next.audit.length}`,
    contentId: id,
    contentVersion: c.contentVersion,
    oldState: c.editorialStatus,
    newState: target,
    at: action.at,
    actorRef: action.actorRef,
    action: "editorial_transition",
  });
  c.editorialStatus = target;
  return trustDataSchema.parse(next);
}

export function publishContent(
  data: TrustData,
  id: string,
  target: "beta" | "released",
  action: { actorRef: string; at: string; human: true; basis: string },
  placementValid: boolean,
  policy: PublishingPolicy = publishingPolicy,
) {
  if (action.human !== true || !action.actorRef.trim())
    throw new Error("Explicit human publication action required");
  const next = structuredClone(data),
    index = createTrustIndex(next),
    c = index.contentById.get(id);
  const decision = canPublishContent(index, id, target, placementValid, policy);
  if (!c || !decision.eligible) return { data, decision };
  const oldState = c.releaseStatus;
  const original = next.snapshots.find(
    (s) =>
      s.content.id === id &&
      s.content.contentVersion === c.contentVersion &&
      JSON.stringify(s.content) === JSON.stringify(c),
  )!;
  c.releaseStatus = target;
  const snapshot = {
    ...structuredClone(original),
    id: `${id}:publication-snapshot:${next.snapshots.length}`,
    content: structuredClone(c),
    capturedAt: action.at,
  };
  next.snapshots.push(snapshot);
  const previous = next.publications.filter((p) => p.contentId === id).at(-1);
  next.publications.push({
    id: `${id}:publication:${next.publications.length}`,
    contentId: id,
    contentVersion: c.contentVersion,
    releaseStatus: target,
    publishedAt: action.at,
    editorialStatusAtPublish: c.editorialStatus,
    reviewIds: (index.reviewsByContent.get(id) ?? [])
      .filter((r) => r.contentVersion === c.materialVersion)
      .map((r) => r.id),
    snapshotId: snapshot.id,
    humanApproval: {
      actorRef: action.actorRef,
      action: "publish",
      basis: action.basis,
    },
    supersedesPublicationId: previous?.id,
  });
  next.audit.push({
    id: `${id}:release:${next.audit.length}`,
    contentId: id,
    contentVersion: c.contentVersion,
    oldState,
    newState: target,
    at: action.at,
    actorRef: action.actorRef,
    action: "publication",
  });
  return { data: trustDataSchema.parse(next), decision };
}
