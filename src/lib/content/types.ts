import { z } from "zod";
export const sourceKinds = [
  "PRIMARY",
  "TRADITIONAL_SCHOLARSHIP",
  "ACADEMIC_SCHOLARSHIP",
  "CONTEMPORARY_ISLAMIC_RESEARCH",
  "INDEPENDENT_COMMENTARY",
  "PUBLIC_DISCUSSION",
  "QALMA_COMMUNITY",
] as const;
export const states = [
  "draft",
  "pending_review",
  "approved",
  "published",
  "rejected",
] as const;
export const safeUrl = z
  .string()
  .url()
  .refine((value) => {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password && !u.port;
  }, "Use a public HTTPS reference without credentials or ports");
export const sourceSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    source_type: z.enum(sourceKinds),
    author: z.string().min(1),
    institution: z.string().min(1),
    title: z.string().min(1),
    url: safeUrl,
    published_at: z.string().nullable(),
    license_type: z.enum([
      "unknown",
      "all-rights-reserved",
      "CC0",
      "CC BY",
      "CC BY-SA",
      "CC BY-NC",
      "CC BY-NC-ND",
    ]),
    license_url: safeUrl.nullable(),
    perspective_label: z.string().min(1),
    tradition_label: z.string().nullable(),
    school_label: z.string().nullable(),
    peer_reviewed: z.boolean().nullable(),
    open_access: z.boolean().nullable(),
    authority_level: z.number().int().min(1).max(7),
    verification_status: z.enum(["metadata_checked", "unverified"]),
    last_verified_at: z.string().nullable(),
    doi: z.string().nullable(),
    verse: z.string().nullable(),
    topics: z.array(z.string()),
    state: z.enum(states),
    provenance: z.object({
      method: z.enum([
        "publisher_metadata",
        "curator_reference",
        "permitted_api",
      ]),
      retrieved_at: z.string(),
      note: z.string(),
    }),
    hadith: z
      .object({
        collection: z.string(),
        book: z.string().nullable(),
        number: z.string(),
        arabic: z.string().nullable(),
        translation: z.string().nullable(),
        grading: z.string().nullable(),
        grader: z.string().nullable(),
        source_url: safeUrl,
      })
      .optional(),
  })
  .strict();
export type ContentSource = z.infer<typeof sourceSchema>;
export type SourceKind = ContentSource["source_type"];
export type EditorialState = ContentSource["state"];
export type Perspective = { label: string; text: string; sourceIds: string[] };
export type Topic = {
  slug: string;
  title: string;
  category: string;
  description: string;
  number: string;
  aliases: string[];
  sourceIds: string[];
  perspectives: Perspective[];
};
export type Brief = {
  id: string;
  topic: string;
  title: string;
  type:
    | "Qalma Brief"
    | "Research Spotlight"
    | "Scholarly Perspective"
    | "Historical Debate"
    | "From the Wider Discussion";
  overview: string;
  why: string;
  sections: Perspective[];
  sourceIds: string[];
  prompt: string;
  followUp: string;
  state: EditorialState;
  revision: { date: string; note: string }[];
};
export type ReadingPath = {
  id: string;
  title: string;
  description: string;
  topics: string[];
  items: { label: string; href: string; kind: string }[];
};
