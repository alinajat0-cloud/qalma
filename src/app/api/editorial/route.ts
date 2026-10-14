import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { readProductRequest, privateHeaders } from "@/lib/product/http";
import { DatabaseReviewQueue } from "@/lib/editorial/database-queue";
import { qalmaAgent } from "@/lib/agents/qalma-agent";
import { getAgentProvider, getEmbedder } from "@/lib/ai/agent-provider";
import { agentFlags } from "@/lib/agents/flags";
import { articleDraft, glossaryDraft } from "@/lib/editorial/drafts";
import { traditions, schools } from "@/lib/knowledge/types";
export const maxDuration = 60;
async function editor() {
  const client = await createClient();
  if (!client) return null;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return null;
  const { data } = await client.rpc("is_content_editor");
  return data === true ? client : null;
}
export async function GET() {
  const client = await editor();
  if (!client)
    return Response.json(
      { error: "Sign in with an editor account to use source review." },
      { status: 403, headers: privateHeaders },
    );
  const { data, error } = await client
    .from("agent_review_queue")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(100);
  return error
    ? Response.json(
        { error: "The hosted review queue is not configured yet." },
        { status: 503, headers: privateHeaders },
      )
    : Response.json({ records: data }, { headers: privateHeaders });
}
const schema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.enum(["discover", "draft", "glossary"]),
      query: z.string().trim().min(3).max(160),
    })
    .strict(),
  z
    .object({
      action: z.enum(["approve", "reject"]),
      id: z.string().max(100),
      revision: z.number().int(),
      note: z.string().min(20).max(2000),
    })
    .strict(),
  z
    .object({
      action: z.literal("tags"),
      id: z.string().max(100),
      revision: z.number().int(),
      school: z.array(z.enum(schools)).max(9),
      tradition: z.array(z.enum(traditions)).max(3),
      topics: z.array(z.string().max(80)).max(20),
    })
    .strict(),
]);
export async function POST(request: Request) {
  const client = await editor();
  if (!client)
    return Response.json(
      { error: "Editor access required." },
      { status: 403, headers: privateHeaders },
    );
  try {
    const input = schema.parse(await readProductRequest(request));
    if ("query" in input) {
      const { data, error } = await client.rpc("reserve_agent_request", {
        agent_task: input.action === "discover" ? "ingestion" : "research",
      });
      if (error || data !== true) throw new Error("Limit reached");
      const dependencies = {
        provider: getAgentProvider(),
        flags: agentFlags(),
        embedder: getEmbedder(),
        queue: new DatabaseReviewQueue(client, input.query),
      };
      if (input.action === "discover")
        return Response.json(
          await qalmaAgent(
            { task: "ingestion", query: input.query },
            dependencies,
          ),
          { headers: privateHeaders },
        );
      const packet = await qalmaAgent(
        { task: "research", question: input.query },
        dependencies,
      );
      if (packet.agent !== "research") throw new Error("Invalid packet");
      const kind = input.action === "glossary" ? "glossary" : "article";
      const draft =
        kind === "glossary" ? glossaryDraft(packet) : articleDraft(packet);
      const saved = await client.from("agent_review_queue").insert({
        id: `${kind}-${draft.id}`,
        kind,
        data: draft,
        discovery_reason: input.query,
        state: "needs_review",
      });
      if (saved.error) throw new Error("Save failed");
      return Response.json({ draft }, { headers: privateHeaders });
    }
    const { data: record, error } = await client
      .from("agent_review_queue")
      .select("*")
      .eq("id", input.id)
      .eq("revision", input.revision)
      .single();
    if (error || !record)
      return Response.json(
        { error: "This record changed. Reload it before editing." },
        { status: 409, headers: privateHeaders },
      );
    let update;
    if (input.action === "tags") {
      if (record.kind !== "source") throw new Error("Select a source");
      update = {
        data: {
          ...record.data,
          source: {
            ...record.data.source,
            school: input.school,
            tradition: input.tradition,
            topics: input.topics,
          },
        },
        state: "needs_review",
      };
    } else
      update = {
        state: input.action === "approve" ? "approved" : "rejected",
        review_note: input.note,
      };
    const saved = await client
      .from("agent_review_queue")
      .update(update)
      .eq("id", input.id)
      .eq("revision", input.revision)
      .select("id");
    if (saved.error || !saved.data?.length) throw new Error("Review not saved");
    return Response.json({ saved: true }, { headers: privateHeaders });
  } catch {
    return Response.json(
      {
        error:
          "Could not complete this action. Check the review state, feature flag and database configuration.",
      },
      { status: 400, headers: privateHeaders },
    );
  }
}
