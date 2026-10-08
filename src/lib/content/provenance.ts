import type { ContentSource, EditorialState } from "./types";
export type Review = {
  reviewerId: string;
  reviewedAt: string;
  decision: "approved" | "rejected";
  note: string;
};
export function transition(
  source: ContentSource,
  next: EditorialState,
  review?: Review,
): ContentSource {
  const allowed: Record<EditorialState, EditorialState[]> = {
    draft: ["pending_review"],
    pending_review: ["approved", "rejected"],
    approved: ["published", "draft"],
    published: ["draft"],
    rejected: ["draft"],
  };
  if (!allowed[source.state].includes(next))
    throw new Error("Invalid editorial transition");
  if (
    ["approved", "rejected"].includes(next) &&
    (!review?.reviewerId.trim() ||
      !review.note.trim() ||
      !Number.isFinite(Date.parse(review.reviewedAt)) ||
      review.decision !== next)
  )
    throw new Error("Human editorial review required");
  return { ...source, state: next };
}
export function engagementLabel(
  origin: "external" | "qalma",
  platform?: string,
) {
  if (origin === "external") {
    if (!platform) throw new Error("External platform required");
    return `External discussion on ${platform} · no Qalma engagement implied`;
  }
  return "Qalma community";
}
