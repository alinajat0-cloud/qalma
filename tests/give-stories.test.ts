import { it, expect } from "vitest";
import { previewAppeals } from "../packages/giving/appeals";
import {
  storyDonationUrl,
  storyVerification,
  type StoryReview,
} from "../packages/giving/stories";
const now = new Date("2026-10-23T12:00:00Z");
const f = {
  ...previewAppeals[0],
  state: "published" as const,
  lastVerified: "2026-10-23",
};
const review: StoryReview = {
  organisationVerified: true,
  campaignOwnerVerified: true,
  activeConfirmed: true,
  storyConsent: "not_applicable",
  imageRights: "no_image",
  checkedAt: "2026-10-23",
  evidenceUrl: f.sourceUrl,
  note: "Organisation-led appeal; no personal story or photo published.",
};
it("never turns demo or merely metadata-checked content into a donation CTA", () => {
  expect(storyDonationUrl(f, "published", undefined, now)).toBeNull();
  expect(storyDonationUrl(f, "demo", review, now)).toBeNull();
  expect(storyDonationUrl(f, "published", review, now)).toBe(f.sourceUrl);
});
it("requires consent for personal stories and rights for photographs", () => {
  expect(
    storyVerification({ ...f, beneficiaryBio: "A named person" }, review, now)
      .verified,
  ).toBe(false);
  expect(
    storyVerification(
      {
        ...f,
        coverImage: "/images/story.jpg",
        imageLicence: "claimed licence",
      },
      review,
      now,
    ).verified,
  ).toBe(false);
});
it("blocks stale, mismatched and unconfirmed campaign evidence", () => {
  for (const patch of [
    { checkedAt: "2026-09-01" },
    { evidenceUrl: "https://example.org" },
    { activeConfirmed: false },
    { campaignOwnerVerified: false },
    { storyConsent: "pending" as const },
  ])
    expect(
      storyDonationUrl(f, "published", { ...review, ...patch }, now),
    ).toBeNull();
});
