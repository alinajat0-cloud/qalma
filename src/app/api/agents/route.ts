import { handleAgentRequest } from "@/lib/agents/api";
import { qalmaAgent } from "@/lib/agents/qalma-agent";
import { agentFlags } from "@/lib/agents/flags";
import { getAgentProvider, getEmbedder } from "@/lib/ai/agent-provider";
export const runtime = "nodejs";
export const maxDuration = 60;
let active = 0;
export async function POST(request: Request) {
  return handleAgentRequest(
    request,
    process.env.QALMA_AGENT_API_TOKEN,
    async (input) => {
      // Per-instance concurrency bound; keep this endpoint internal, never an anonymous paid API.
      if (active >= 2) throw new Error("Busy");
      active++;
      try {
        return await qalmaAgent(input, {
          provider: getAgentProvider(),
          embedder: getEmbedder(),
          flags: agentFlags(),
        });
      } finally {
        active--;
      }
    },
  );
}
