import type { AgentProvider } from "../ai/agent-types";
import type { Embedder } from "../knowledge/embeddings";
import type { KnowledgeFilters } from "../knowledge/types";
import { askAgent } from "./ask-agent";
import { researchAgent } from "./research-agent";
import { tutorAgent, type SemanticEvaluator } from "./tutor-agent";
import { ingestionAgent, type ReviewQueue } from "./ingestion-agent";
import { agentFlags } from "./flags";
export type AgentRequest =
  | {
      task: "ask" | "research" | "auto";
      question: string;
      filters?: KnowledgeFilters;
    }
  | { task: "tutor"; input: unknown }
  | { task: "ingestion"; query: string };
export async function qalmaAgent(
  request: AgentRequest,
  dependencies: {
    provider: AgentProvider;
    flags: ReturnType<typeof agentFlags>;
    embedder?: Embedder;
    evaluator?: SemanticEvaluator;
    queue?: ReviewQueue;
  },
) {
  const task =
    request.task === "auto"
      ? /\b(research|chronology|research packet)\b/i.test(request.question)
        ? "research"
        : "ask"
      : request.task;
  if (!dependencies.flags[task])
    throw new Error(`Agent feature disabled: ${task}`);
  const { provider, embedder } = dependencies;
  if (request.task === "tutor")
    return tutorAgent(request.input, provider, dependencies.evaluator);
  if (request.task === "ingestion") {
    if (!dependencies.queue) throw new Error("Durable review queue required");
    return ingestionAgent(request.query, dependencies.queue);
  }
  return task === "research"
    ? researchAgent(request.question, provider, request.filters, embedder)
    : askAgent(request.question, provider, request.filters, embedder);
}
