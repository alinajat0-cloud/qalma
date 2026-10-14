import { createHash } from "node:crypto";
import { answerSchema } from "../agents/schemas";
import { citations, validateClaims } from "../agents/tools/citations";
import { knowledgeChunks, knowledgeSources } from "../knowledge/catalog";
import { perspectives } from "../knowledge/perspectives";
import { briefs } from "../content/corpus";
import type { KnowledgeFilters, Evidence } from "../knowledge/types";
export const sourceRevision = createHash("sha256")
  .update(JSON.stringify([knowledgeChunks, knowledgeSources]))
  .digest("hex");
/** A cache stores human-reviewed claims only. Resolve URLs and readings from our current catalogue. */
export function trustedAnswer(
  raw: unknown,
  question: string,
  filters: KnowledgeFilters = {},
) {
  const result = answerSchema.parse(raw);
  const ids = new Set(
    [...result.claims, ...result.disagreements].flatMap((c) => c.evidenceIds),
  );
  const pool: Evidence[] = knowledgeChunks
    .filter((c) => ids.has(c.id))
    .map((chunk) => ({
      chunk,
      score: 1,
      sources: knowledgeSources.filter((s) => chunk.sourceIds.includes(s.id)),
    }));
  if (
    pool.some((e) =>
      e.sources.some(
        (s) =>
          (filters.school && !s.school.includes(filters.school)) ||
          (filters.tradition && !s.tradition.includes(filters.tradition)) ||
          (filters.category && s.source_type !== filters.category),
      ),
    )
  )
    throw new Error("Cache perspective mismatch");
  validateClaims([...result.claims, ...result.disagreements], pool);
  return {
    agent: "ask" as const,
    question,
    ...result,
    mode: "generated" as const,
    provider: "reviewed-cache",
    citations: citations([...result.claims, ...result.disagreements], pool),
    perspectives: perspectives(pool),
    deeperReadings: [
      ...new Set(
        pool.flatMap((e) =>
          briefs
            .filter((b) => b.topic === e.chunk.topic)
            .map((b) => `/briefs/${b.id}`),
        ),
      ),
    ].slice(0, 5),
    uncertainties: result.uncertainties,
    educationalNote:
      "Human-reviewed educational answer. Not a personalised fatwa.",
    service: {
      live: false,
      notice:
        "Previously reviewed answer. No question was sent to an AI provider.",
    },
  };
}
