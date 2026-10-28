import { z } from "zod";

const id = z.string().trim().min(1);
const ids = z.array(id);
export const editorialStatusSchema = z.enum([
  "draft",
  "source_grounded",
  "editorial_reviewed",
  "specialist_reviewed",
]);
export const releaseStatusSchema = z.enum([
  "planned",
  "internal",
  "beta",
  "released",
  "retired",
]);
export type EditorialStatus = z.infer<typeof editorialStatusSchema>;
export type ReleaseStatus = z.infer<typeof releaseStatusSchema>;
export const sourceSchema = z.object({
  id,
  title: id,
  author: z.string().optional(),
  editor: z.string().optional(),
  translator: z.string().optional(),
  sourceType: z.enum([
    "quran",
    "hadith_collection",
    "classical_text",
    "modern_academic",
    "specialist_reference",
    "institutional",
    "primary_historical",
    "other",
  ]),
  status: z.enum([
    "active",
    "unavailable",
    "superseded",
    "disputed",
    "deprecated",
  ]),
  publicationYear: z.number().int().optional(),
  edition: z.string().optional(),
  publisher: z.string().optional(),
  language: z.string().optional(),
  url: z.url().optional(),
  isbn: z.string().optional(),
  doi: z.string().optional(),
  perspectiveIds: ids,
  notes: z.string().optional(),
});
export const locatorSchema = z
  .object({
    sourceId: id,
    page: id.optional(),
    volume: id.optional(),
    chapter: id.optional(),
    section: id.optional(),
    surah: z.number().int().min(1).max(114).optional(),
    ayah: z.number().int().min(1).max(286).optional(),
    hadithNumber: id.optional(),
    collection: id.optional(),
    grading: z
      .object({ attribution: id, value: id, disputed: z.boolean() })
      .optional(),
    edition: id.optional(),
    translation: id.optional(),
    note: id.optional(),
  })
  .refine(
    (v) => (v.surah === undefined) === (v.ayah === undefined),
    "Surah and ayah must be supplied together",
  );
export const evidenceSchema = z
  .object({
    sourceId: id,
    role: z.enum([
      "primary",
      "supporting",
      "historical_context",
      "methodological",
      "alternative_view",
      "translation",
    ]),
    locator: locatorSchema,
    context: id,
  })
  .refine(
    (v) => v.sourceId === v.locator.sourceId,
    "Locator source must match evidence",
  );
export const claimSchema = z.object({
  id,
  lessonId: id,
  contentVersion: id,
  claimKey: id,
  text: id,
  conceptIds: ids,
  category: z.enum([
    "definition",
    "historical",
    "legal",
    "theological",
    "interpretive",
    "biographical",
    "linguistic",
    "ethical",
    "methodological",
    "other",
  ]),
  required: z.boolean(),
  evidence: z.array(evidenceSchema),
  perspectiveIds: ids,
  disagreementId: id.optional(),
  framing: z.enum([
    "educational",
    "school_specific",
    "majority",
    "minority",
    "disputed",
    "interpretive",
  ]),
  editorialStatus: editorialStatusSchema,
  lastVerifiedAt: z.iso.datetime().optional(),
});
export const perspectiveSchema = z.object({
  id,
  type: z.enum([
    "madhhab",
    "theological_school",
    "scholarly_position",
    "historical_interpretation",
    "other",
  ]),
  name: id,
  description: z.string().optional(),
});
export const disagreementSchema = z.object({
  id,
  topic: id,
  nature: z.enum([
    "legal",
    "theological",
    "historical",
    "interpretive",
    "methodological",
  ]),
  positions: z
    .array(
      z.object({
        perspectiveId: id.optional(),
        label: id,
        summary: id,
        sourceIds: ids,
      }),
    )
    .min(2),
  learnerNote: z.string().optional(),
  criticalUnresolved: z.boolean(),
});
export const issueSchema = z.object({
  id,
  contentId: id,
  claimId: id.optional(),
  severity: z.enum(["note", "minor", "major", "blocking"]),
  category: z.enum([
    "source",
    "accuracy",
    "overclaim",
    "perspective",
    "citation",
    "wording",
    "outdated",
    "other",
  ]),
  status: z.enum(["open", "resolved", "accepted"]),
  description: id,
});
export const reviewScopeSchema = z.enum([
  "full_lesson",
  "claims",
  "legal_accuracy",
  "theology",
  "history",
  "sources",
  "finance",
  "other",
]);
export const reviewSchema = z.object({
  id,
  contentId: id,
  contentVersion: id,
  reviewerId: id,
  reviewerRole: id,
  kind: z.enum(["editorial", "specialist"]),
  scope: reviewScopeSchema,
  outcome: z.enum([
    "approved",
    "approved_with_notes",
    "changes_required",
    "rejected",
  ]),
  reviewedAt: z.iso.datetime(),
  notes: z.string().optional(),
  issueIds: ids,
});
/** Internal only. Never project this object into learner or Tutor payloads. */
export const reviewerSchema = z.object({
  id,
  role: id,
  qualifications: z.array(id),
  privateNotes: z.string().optional(),
  publicAttribution: z.string().optional(),
});
export const contentSchema = z.object({
  id,
  contentVersion: id,
  materialVersion: id,
  editorialStatus: editorialStatusSchema,
  releaseStatus: releaseStatusSchema,
  sourceIds: ids,
  claimIds: ids,
  provenanceState: z.enum(["missing", "partial", "complete"]),
  requiredClaimKeys: ids,
  scope: z.enum(["educational", "historical", "conceptual", "legal_overview"]),
  sensitiveTopics: z.array(
    z.enum([
      "sectarian",
      "legal",
      "political",
      "medical",
      "financial",
      "family",
      "takfir",
      "violence",
    ]),
  ),
  requiredSpecialistScopes: z.array(reviewScopeSchema),
  contextualDisagreementNote: z.string().optional(),
});
export const snapshotSchema = z.object({
  id,
  content: contentSchema,
  claims: z.array(claimSchema),
  sources: z.array(sourceSchema),
  perspectives: z.array(perspectiveSchema),
  disagreements: z.array(disagreementSchema),
  authoredContent: id,
  capturedAt: z.iso.datetime(),
});
export const publicationSchema = z.object({
  id,
  contentId: id,
  contentVersion: id,
  releaseStatus: z.enum(["beta", "released"]),
  publishedAt: z.iso.datetime(),
  editorialStatusAtPublish: editorialStatusSchema,
  reviewIds: ids,
  snapshotId: id,
  humanApproval: z.object({
    actorRef: id,
    action: z.literal("publish"),
    basis: id,
  }),
  supersedesPublicationId: id.optional(),
});
export const auditSchema = z.object({
  id,
  contentId: id,
  contentVersion: id,
  oldState: id,
  newState: id,
  at: z.iso.datetime(),
  actorRef: id,
  action: id,
});
export const trustDataSchema = z.object({
  contents: z.array(contentSchema),
  sources: z.array(sourceSchema),
  claims: z.array(claimSchema),
  perspectives: z.array(perspectiveSchema),
  disagreements: z.array(disagreementSchema),
  issues: z.array(issueSchema),
  reviews: z.array(reviewSchema),
  reviewers: z.array(reviewerSchema),
  snapshots: z.array(snapshotSchema),
  publications: z.array(publicationSchema),
  audit: z.array(auditSchema),
});
export type TrustData = z.infer<typeof trustDataSchema>;
export type Content = z.infer<typeof contentSchema>;
export type KnowledgeClaim = z.infer<typeof claimSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type ReviewScope = z.infer<typeof reviewScopeSchema>;
