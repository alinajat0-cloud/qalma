import { z } from "zod";
const id = z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(100),
  text = z.string().trim().min(1).max(1400),
  date = z.string().date();
const ids = z.array(id).max(50);
export const approvalSchema = z
  .object({
    reviewId: id,
    revision: z.number().int().positive(),
    reviewedAt: date,
    reviewDueAt: date,
    checks: z
      .array(
        z.enum([
          "registration",
          "identity",
          "ownership",
          "contact",
          "recent_activity",
          "project_exists",
          "geography",
          "evidence",
          "dignity",
        ]),
      )
      .min(1),
    approvedUrl: z.string().optional(),
  })
  .strict();
export const placeSchema = z
  .object({
    id,
    name: text,
    alternateLabels: z.array(text),
    regionType: z.enum(["country", "territory", "crisis_region", "community"]),
    summary: text,
    humanitarianContext: text,
    sourceIds: ids,
    updatedAt: date,
    status: z.enum(["active", "context_only", "inactive"]),
    causeIds: ids,
    imageKey: text,
  })
  .strict();
export const causeSchema = z
  .object({
    id,
    type: z.enum([
      "food",
      "water",
      "medical",
      "shelter",
      "education",
      "displacement",
      "reconstruction",
      "family_support",
      "emergency_relief",
      "other",
    ]),
    title: text,
    description: text,
    placeIds: ids,
  })
  .strict();
export const sourceSchema = z
  .object({
    id,
    title: text,
    publisher: text,
    url: text,
    reportDate: text,
    checkedAt: date,
    role: z.enum([
      "humanitarian_context",
      "project_verification",
      "partner_registration",
      "impact_report",
      "project_update",
    ]),
    supports: ids,
  })
  .strict();
export const partnerSchema = z
  .object({
    id,
    name: text,
    website: text,
    allowedDomains: z.array(text).min(1),
    registrationRequired: z.boolean(),
    registration: z
      .object({ jurisdiction: text, number: text, sourceId: id })
      .strict()
      .optional(),
    status: z.enum(["pending", "verified", "expired", "rejected", "suspended"]),
    revision: z.number().int().positive(),
    approval: approvalSchema.optional(),
  })
  .strict();
export const evidenceSchema = z
  .object({
    id,
    projectId: id,
    sourceId: id,
    type: z.enum([
      "partner_page",
      "annual_report",
      "project_update",
      "official_statement",
      "impact_report",
      "registration_record",
      "photo",
      "other",
    ]),
    title: text,
    checkedAt: date,
    publishedAt: date.optional(),
    supports: ids,
  })
  .strict();
export const claimSchema = z
  .object({
    id,
    text,
    sourceId: id,
    attribution: text,
    asOf: date,
    scope: text,
  })
  .strict();
export const projectSchema = z
  .object({
    id,
    title: text,
    placeId: id,
    causeIds: ids.min(1),
    partnerId: id,
    summary: text,
    status: z.enum(["planned", "active", "paused", "completed", "closed"]),
    verificationStatus: z.enum(["unverified", "verified", "expired"]),
    revision: z.number().int().positive(),
    donationMode: z.literal("external"),
    donationUrl: text.optional(),
    linkStatus: z.enum(["active", "expired", "unavailable"]),
    linkCheckedAt: date.optional(),
    linkReviewDueAt: date.optional(),
    evidenceIds: ids,
    updatedAt: date,
    approval: approvalSchema.optional(),
    impactClaims: z.array(claimSchema),
    zakatStatus: z.enum(["not_claimed", "partner_claimed", "verified"]),
    zakatEvidenceId: id.optional(),
  })
  .strict();
export const storySchema = z
  .object({
    id,
    projectId: id,
    title: text,
    summary: text,
    sourceId: id,
    identifiable: z.boolean(),
    consentStatus: z.enum([
      "documented",
      "partner_confirmed",
      "not_applicable",
    ]),
    imageRightsStatus: z.enum(["cleared", "partner_supplied", "none"]),
    consentEvidenceId: id.optional(),
    imageEvidenceId: id.optional(),
    imageKey: text.optional(),
  })
  .strict();
export const giveRegistrySchema = z
  .object({
    version: z.literal(2),
    mode: z.literal("staged"),
    places: z.array(placeSchema),
    causes: z.array(causeSchema),
    partners: z.array(partnerSchema),
    projects: z.array(projectSchema),
    sources: z.array(sourceSchema),
    evidence: z.array(evidenceSchema),
    stories: z.array(storySchema),
  })
  .strict();
export type GiveRegistry = z.infer<typeof giveRegistrySchema>;
export type GiveProject = z.infer<typeof projectSchema>;
export type GivePartner = z.infer<typeof partnerSchema>;
export type GivePlace = z.infer<typeof placeSchema>;
