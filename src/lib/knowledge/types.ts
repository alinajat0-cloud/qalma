import { z } from "zod";
export const traditions = ["Sunni", "Twelver Shia", "Ibadi"] as const;
export const schools = [
  "Hanafi",
  "Maliki",
  "Shafi‘i",
  "Hanbali",
  "Ash‘ari",
  "Maturidi",
  "Athari",
  "Mu‘tazili",
  "Sufi / tasawwuf",
] as const;
export const categories = [
  "PRIMARY",
  "TRADITIONAL",
  "ACADEMIC",
  "CONTEMPORARY",
  "PUBLIC_DISCUSSION",
] as const;
export const filtersSchema = z
  .object({
    tradition: z.enum(traditions).optional(),
    school: z.enum(schools).optional(),
    category: z.enum(categories).optional(),
  })
  .strict();
export type KnowledgeFilters = z.infer<typeof filtersSchema>;
export type KnowledgeSource = {
  id: string;
  title: string;
  author: string;
  source_type: (typeof categories)[number];
  genre: string;
  publication: string;
  year: number | null;
  language: string | null;
  school: string[];
  tradition: string[];
  discipline: string[];
  topics: string[];
  authority_level: number;
  licence: string;
  licence_url: string | null;
  open_access: boolean | null;
  full_text_available: boolean;
  doi: string | null;
  isbn: string | null;
  url: string;
  verification_status: "metadata_checked" | "unverified";
  last_verified_at: string | null;
  provenance: string;
  perspective: string;
};
export type KnowledgeChunk = {
  id: string;
  title: string;
  text: string;
  topic: string;
  aliases: string[];
  sourceIds: string[];
  kind: "qalma-editorial";
  review: "specialist_review_pending";
};
export type Evidence = {
  chunk: KnowledgeChunk;
  sources: KnowledgeSource[];
  score: number;
};
export type Retrieval = {
  query: string;
  concepts: string[];
  evidence: Evidence[];
  mode: "hybrid" | "lexical-alias";
  warnings: string[];
};
