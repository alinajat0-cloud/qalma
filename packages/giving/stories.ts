import { donationUrl, type Fundraiser } from "./model";
export { storyReviewSchema, type StoryReview } from "./story-schema";
import type { StoryReview } from "./story-schema";
export function storyVerification(
  f: Fundraiser,
  review: StoryReview | undefined,
  now = new Date(),
) {
  if (!review)
    return { verified: false, reason: "Story and partner review pending" };
  const age =
    (now.getTime() - Date.parse(review.checkedAt + "T00:00:00Z")) / 86400000;
  const valid =
    age >= 0 &&
    age <= 14 &&
    review.organisationVerified &&
    review.campaignOwnerVerified &&
    review.activeConfirmed &&
    review.storyConsent !== "pending" &&
    review.imageRights !== "pending" &&
    (!f.coverImage ||
      (review.imageRights === "documented" &&
        review.storyConsent === "documented")) &&
    (!f.beneficiaryBio || review.storyConsent === "documented") &&
    review.evidenceUrl === f.sourceUrl;
  return {
    verified: valid,
    reason: valid
      ? `Checked ${review.checkedAt}`
      : "Current verification required",
  };
}
export function storyDonationUrl(
  f: Fundraiser,
  mode: string,
  review: StoryReview | undefined,
  now = new Date(),
) {
  return storyVerification(f, review, now).verified
    ? donationUrl(f, mode, now)
    : null;
}
export function causeHubs(campaigns: Fundraiser[]) {
  return [...new Set(campaigns.map((c) => c.location))].map((location) => ({
    location,
    count: campaigns.filter((c) => c.location === location).length,
  }));
}
