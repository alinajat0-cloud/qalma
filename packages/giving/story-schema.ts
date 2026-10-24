import { z } from "zod";
export const storyReviewSchema = z.object({
  organisationVerified: z.boolean(),
  campaignOwnerVerified: z.boolean(),
  activeConfirmed: z.boolean(),
  storyConsent: z.enum(["documented", "not_applicable", "pending"]),
  imageRights: z.enum(["documented", "no_image", "pending"]),
  checkedAt: z.string().date(),
  evidenceUrl: z.string().url(),
  note: z.string().min(20).max(1000),
});
export type StoryReview = z.infer<typeof storyReviewSchema>;
