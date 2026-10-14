import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ReviewQueue, ReviewCandidate } from "../agents/ingestion-agent";
import type { KnowledgeSource } from "../knowledge/types";
/** Uses the authenticated editor's RLS-scoped database client; no service-role key. */
export class DatabaseReviewQueue implements ReviewQueue {
  constructor(
    private client: SupabaseClient,
    private reason: string,
  ) {}
  async sources(): Promise<KnowledgeSource[]> {
    const { data, error } = await this.client
      .from("agent_review_queue")
      .select("data")
      .eq("kind", "source")
      .limit(1000);
    if (error) throw new Error("Review queue unavailable");
    return data.map((r) => (r.data as ReviewCandidate).source);
  }
  async enqueue(candidate: ReviewCandidate) {
    const { error } = await this.client.from("agent_review_queue").upsert(
      {
        id: candidate.id,
        kind: "source",
        data: candidate,
        discovery_reason: this.reason,
        state: "needs_review",
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (error) throw new Error("Could not persist review candidate");
  }
}
