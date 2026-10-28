import { trustDataSchema, type TrustData, type Content } from "./schema";
import { createTrustIndex } from "./policy";
type HumanAction = { actorRef: string; at: string; human: true };
function authorize(action: HumanAction) {
  if (action.human !== true || !action.actorRef.trim())
    throw new Error("Human editorial action required");
}
/** No inference from text diffs: editors classify edits explicitly. New versions need explicit publication. */
export function reviseContent(
  data: TrustData,
  id: string,
  version: string,
  material: boolean,
  authoredContent: string,
  action: HumanAction,
) {
  authorize(action);
  const next = structuredClone(data),
    c = next.contents.find((c) => c.id === id);
  if (
    !c ||
    next.snapshots.some(
      (s) => s.content.id === id && s.content.contentVersion === version,
    )
  )
    throw new Error("New unique content version required");
  const previousVersion = c.contentVersion;
  c.contentVersion = version;
  c.releaseStatus = "internal";
  if (material) {
    c.materialVersion = version;
    c.editorialStatus = "draft";
    c.provenanceState = "partial";
    for (const claim of next.claims.filter((claim) => claim.lessonId === id)) {
      claim.contentVersion = version;
      claim.editorialStatus = "draft";
      delete claim.lastVerifiedAt;
    }
  }
  next.snapshots.push({
    id: `${id}:revision:${version}`,
    content: structuredClone(c),
    claims: structuredClone(
      next.claims.filter((claim) => claim.lessonId === id),
    ),
    sources: structuredClone(
      next.sources.filter((s) => c.sourceIds.includes(s.id)),
    ),
    perspectives: structuredClone(next.perspectives),
    disagreements: structuredClone(next.disagreements),
    authoredContent,
    capturedAt: action.at,
  });
  next.audit.push({
    id: `${id}:revision-audit:${next.audit.length}`,
    contentId: id,
    contentVersion: version,
    oldState: previousVersion,
    newState: version,
    at: action.at,
    actorRef: action.actorRef,
    action: material
      ? "material_revision_review_invalidated"
      : "non_material_revision",
  });
  return trustDataSchema.parse(next);
}
export function retireContent(
  data: TrustData,
  id: string,
  action: HumanAction,
) {
  authorize(action);
  const next = structuredClone(data),
    c = next.contents.find((c) => c.id === id);
  if (!c || !["beta", "released"].includes(c.releaseStatus))
    throw new Error("Only published content can be retired");
  next.audit.push({
    id: `${id}:retire:${next.audit.length}`,
    contentId: id,
    contentVersion: c.contentVersion,
    oldState: c.releaseStatus,
    newState: "retired",
    at: action.at,
    actorRef: action.actorRef,
    action: "retire",
  });
  c.releaseStatus = "retired";
  return trustDataSchema.parse(next);
}
export function changeSourceStatus(
  data: TrustData,
  id: string,
  status: TrustData["sources"][number]["status"],
  action: HumanAction,
) {
  authorize(action);
  const next = structuredClone(data),
    index = createTrustIndex(next),
    source = index.sourceById.get(id);
  if (!source) throw new Error("Missing source");
  source.status = status;
  for (const c of next.contents.filter((c) => c.sourceIds.includes(id))) {
    const previous = c.editorialStatus;
    if (status !== "active") {
      c.editorialStatus = "draft";
      c.provenanceState = "partial";
      next.issues.push({
        id: `${c.id}:source-change:${next.issues.length}`,
        contentId: c.id,
        severity: "major",
        category: "source",
        status: "open",
        description: `Source ${id} is ${status}; verify affected claims before publication.`,
      });
    }
    next.audit.push({
      id: `${c.id}:source-audit:${next.audit.length}`,
      contentId: c.id,
      contentVersion: c.contentVersion,
      oldState: previous,
      newState: c.editorialStatus,
      at: action.at,
      actorRef: action.actorRef,
      action: `source_status:${id}:${status}`,
    });
  }
  return trustDataSchema.parse(next);
}
/** Capture editorial metadata after review without replacing any historical snapshot. */
export function captureSnapshot(
  data: TrustData,
  contentId: string,
  authoredContent: string,
  action: HumanAction,
) {
  authorize(action);
  const next = structuredClone(data),
    c = next.contents.find((c) => c.id === contentId) as Content | undefined;
  if (!c) throw new Error("Missing content");
  next.snapshots.push({
    id: `${contentId}:snapshot:${next.snapshots.length}`,
    content: structuredClone(c),
    claims: structuredClone(
      next.claims.filter((claim) => claim.lessonId === contentId),
    ),
    sources: structuredClone(
      next.sources.filter((s) => c.sourceIds.includes(s.id)),
    ),
    perspectives: structuredClone(next.perspectives),
    disagreements: structuredClone(next.disagreements),
    authoredContent,
    capturedAt: action.at,
  });
  return trustDataSchema.parse(next);
}
