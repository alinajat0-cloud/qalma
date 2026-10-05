import type { SourceRecord } from "../catalog";
export interface SearchService {
  search(
    query: string,
    cursor?: string,
  ): Promise<{
    items: { id: string; type: string; title: string }[];
    nextCursor?: string;
  }>;
}
export interface SemanticSearch {
  search(embedding: number[], limit: number): Promise<SourceRecord[]>;
}
export interface RateLimiter {
  consume(
    key: string,
    limit: number,
    windowSeconds: number,
  ): Promise<{ allowed: boolean; retryAfterSeconds: number }>;
}
export interface ObjectStorage {
  createUpload(
    userId: string,
    name: string,
    mimeType: string,
  ): Promise<{ url: string; path: string }>;
  signedDownload(path: string): Promise<string>;
}
export interface Analytics {
  capture(
    event: string,
    properties: Record<string, string | number | boolean>,
  ): void;
}
export const analytics: Analytics = {
  capture() {
    /* No tracking until consent and a provider are configured. */
  },
};
export type SubscriptionStatus = "free" | "plus" | "beta_unlocked";
export type PlusFeature =
  | "deep_research"
  | "source_comparison"
  | "unlimited_saves"
  | "learning_history"
  | "personalised_recall"
  | "discussion_summary"
  | "research_folders"
  | "long_answers"
  | "higher_ai_limits";
export function hasFeature(
  status: SubscriptionStatus,
  _feature: PlusFeature,
): boolean {
  return status === "plus" || status === "beta_unlocked";
}
