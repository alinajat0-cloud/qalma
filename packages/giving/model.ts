import { storyReviewSchema } from "./story-schema";
import { z } from "zod";
export const causeCategories = [
  "Emergency relief",
  "Medical",
  "Food & water",
  "Refugees / displacement",
  "Education",
  "Reconstruction",
  "Local/community",
  "Other verified causes",
] as const;
export const providers = {
  "www.islamic-relief.org.uk": "Islamic Relief UK",
  "www.unicef.org.uk": "UNICEF UK",
} as const;
export function providerForUrl(value: string): string | null {
  try {
    const u = new URL(value);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.port ||
      u.search ||
      u.hash
    )
      return null;
    return providers[u.hostname as keyof typeof providers] ?? null;
  } catch {
    return null;
  }
}
export const fundraiserSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .max(80),
    title: z.string().min(5).max(180),
    organizer: z.string().min(2).max(120),
    organizerType: z.enum(["organisation", "person"]),
    coverImage: z
      .string()
      .regex(
        /^\/images\/[a-zA-Z0-9/_-]+\.(?:webp|png|jpg)$/,
        "Use a reviewed local image in /images/.",
      )
      .nullable(),
    imageLicence: z.string().nullable(),
    summary: z.string().min(20).max(700),
    sourceUrl: z
      .string()
      .url()
      .refine(
        (v) => !!providerForUrl(v),
        "Use an approved provider’s HTTPS URL without query parameters.",
      ),
    provider: z.string(),
    location: z.string().min(2).max(100),
    category: z.enum(causeCategories),
    amountRaised: z.number().nonnegative().nullable(),
    target: z.number().positive().nullable(),
    currency: z.enum(["GBP", "USD", "EUR"]),
    dataMode: z.enum(["unknown", "manual", "live"]),
    lastVerified: z.string().date().nullable(),
    verification: z.enum([
      "unverified",
      "official_source_checked",
      "needs_review",
    ]),
    contextSlug: z.enum(["sudan", "palestine"]).nullable(),
    endDate: z.string().date().nullable(),
    beneficiaryBio: z.string().max(500).nullable(),
    story: z
      .object({
        paragraphs: z.array(z.string().min(1).max(900)).min(1).max(6),
        need: z.string().min(1).max(500),
      })
      .optional(),
    storyReview: storyReviewSchema.optional(),
    state: z.enum([
      "draft",
      "pending_review",
      "approved",
      "published",
      "withdrawn",
    ]),
    reviewNote: z.string().max(1000),
    revision: z.number().int().positive(),
  })
  .strict()
  .refine(
    (v) => v.provider === providerForUrl(v.sourceUrl),
    "Provider does not match the source URL.",
  )
  .refine(
    (v) =>
      v.dataMode !== "unknown" ||
      (v.amountRaised === null && v.target === null),
    "Unknown totals must remain unset.",
  )
  .refine(
    (v) => !v.coverImage || !!v.imageLicence,
    "Image reuse permission is required.",
  );
export type Fundraiser = z.infer<typeof fundraiserSchema>;
export function fundraiserFreshness(f: Fundraiser, today = new Date()) {
  if (!f.lastVerified) return "unverified";
  const age =
    (today.getTime() - Date.parse(`${f.lastVerified}T00:00:00Z`)) / 86400000;
  if (
    age < 0 ||
    age > 14 ||
    (f.endDate && Date.parse(`${f.endDate}T23:59:59Z`) < today.getTime())
  )
    return "needs_review";
  return f.verification;
}
export function progressPercent(f: Fundraiser, today = new Date()) {
  return f.dataMode !== "unknown" &&
    fundraiserFreshness(f, today) === "official_source_checked" &&
    f.amountRaised !== null &&
    f.target !== null
    ? Math.min(100, Math.round((f.amountRaised / f.target) * 100))
    : null;
}
export function checkoutUrl(f: Fundraiser) {
  return providerForUrl(f.sourceUrl) === f.provider ? f.sourceUrl : null;
}
export function canPublish(f: Fundraiser, today = new Date()) {
  return (
    f.dataMode !== "live" &&
    f.state === "approved" &&
    fundraiserFreshness(f, today) === "official_source_checked" &&
    f.reviewNote.trim().length >= 20 &&
    !!checkoutUrl(f)
  );
}

/** Consumer checkout requires both a live published response and current editorial approval. */
export function donationUrl(f: Fundraiser, mode: string, now = new Date()) {
  return mode === "published" &&
    f.state === "published" &&
    f.reviewNote.trim().length >= 20 &&
    fundraiserFreshness(f, now) === "official_source_checked"
    ? checkoutUrl(f)
    : null;
}
