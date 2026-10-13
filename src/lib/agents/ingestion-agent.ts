import { createHash } from "node:crypto";
import { z } from "zod";
import { discoverLiterature, type AcademicWork } from "../academic/discovery";
import { classifyWork } from "../knowledge/classify";
import { sourceReviewAgent } from "./source-review-agent";
import { knowledgeSources } from "../knowledge/catalog";
import type { KnowledgeSource } from "../knowledge/types";
export type ReviewCandidate = {
  id: string;
  state: "pending_review";
  source: KnowledgeSource;
  review: ReturnType<typeof sourceReviewAgent>;
};
export interface ReviewQueue {
  enqueue(candidate: ReviewCandidate): Promise<void>;
  sources(): Promise<KnowledgeSource[]>;
}
/** Explicit test/dev queue. Production callers must inject durable persistence. */
export class MemoryReviewQueue implements ReviewQueue {
  readonly items = new Map<string, ReviewCandidate>();
  async sources() {
    return [...this.items.values()].map((c) => c.source);
  }
  async enqueue(candidate: ReviewCandidate) {
    this.items.set(candidate.id, candidate);
  }
}
export async function ingestionAgent(
  query: string,
  queue: ReviewQueue,
  discover: typeof discoverLiterature = discoverLiterature,
) {
  query = z.string().trim().min(3).max(160).parse(query);
  const result = await discover(query),
    records = [...knowledgeSources, ...(await queue.sources())],
    candidates: ReviewCandidate[] = [];
  for (const work of result.works.slice(0, 24)) {
    const candidate = ingestMetadata(work, records);
    if (candidate.review.duplicateId) continue;
    await queue.enqueue(candidate);
    candidates.push(candidate);
    records.push(candidate.source);
  }
  return {
    agent: "ingestion" as const,
    query,
    providers: result.providers,
    candidates,
    state: "pending_review",
    published: 0,
    skippedDuplicates: Math.min(result.works.length, 24) - candidates.length,
    truncated: Math.max(0, result.works.length - 24),
  };
}
export function ingestMetadata(
  work: AcademicWork,
  records: KnowledgeSource[] = knowledgeSources,
): ReviewCandidate {
  const source = classifyWork(work);
  const id = createHash("sha256")
    .update((source.doi ?? source.url).toLowerCase())
    .digest("hex");
  return {
    id,
    state: "pending_review",
    source,
    review: sourceReviewAgent(source, records),
  };
}
