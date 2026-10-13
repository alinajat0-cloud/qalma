import { checkGrounding } from "./grounding";
import { z } from "zod";
import type { AgentProvider } from "../ai/agent-types";
import { retrieve } from "../knowledge/retrieval";
import type { KnowledgeFilters } from "../knowledge/types";
import type { Embedder } from "../knowledge/embeddings";
import { perspectives } from "../knowledge/perspectives";
import { runStructured } from "./runtime";
import { answerSchema } from "./schemas";
import { evidenceTools, glossaryTool, topicGraphTool } from "./tools";
import { citations, validateClaims } from "./tools/citations";
import { briefs } from "../content/corpus";
export async function askAgent(
  question: string,
  provider: AgentProvider,
  filters: KnowledgeFilters = {},
  embedder?: Embedder,
) {
  question = z.string().trim().min(2).max(1500).parse(question);
  const deadline = AbortSignal.timeout(50000);
  const retrieval = await retrieve(question, filters, embedder),
    pool = [...retrieval.evidence];
  const local = () => ({
    claims: pool
      .slice(0, 3)
      .map((e) => ({ text: e.chunk.text, evidenceIds: [e.chunk.id] })),
    disagreements: [],
    uncertainties: [
      "Original Qalma editorial material; specialist review pending. No unrestricted generation in local mode.",
    ],
  });
  let result: z.infer<typeof answerSchema> = local(),
    mode: "generated" | "local-evidence" | "insufficient" = pool.length
      ? "local-evidence"
      : "insufficient",
    trace: string[] = [];
  if (provider.name !== "mock")
    try {
      const generated = await runStructured(
        provider,
        "Answer the question in plain language, using evidence tools as needed. Support every factual claim, distinguish perspectives, and expose disagreement. Do not use direct quotations.",
        { question, filters, retrieval },
        answerSchema,
        [
          ...evidenceTools(filters, pool, embedder),
          glossaryTool,
          topicGraphTool,
        ],
        deadline,
      );
      validateClaims(
        [...generated.value.claims, ...generated.value.disagreements],
        pool,
      );
      await checkGrounding(
        provider,
        question,
        [...generated.value.claims, ...generated.value.disagreements],
        pool,
        deadline,
      );
      result = generated.value;
      trace = [
        ...generated.trace,
        "validate_citations",
        "semantic_grounding_review",
      ];
      mode = "generated";
    } catch {
      pool.splice(0, pool.length, ...retrieval.evidence);
      result = local();
      mode = pool.length ? "local-evidence" : "insufficient";
      retrieval.warnings.push(
        "Generation unavailable or failed validation. Showing retrieved editorial evidence, not a generated answer.",
      );
    }
  const used = [...result.claims, ...result.disagreements];
  return {
    agent: "ask" as const,
    mode,
    provider: provider.name,
    question,
    ...result,
    citations: citations(used, pool),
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
    retrieval: { mode: retrieval.mode, concepts: retrieval.concepts },
    warnings: retrieval.warnings,
    trace,
    educationalNote:
      "Educational explanation; not a personalised fatwa. Citation identity checks do not certify every generated claim.",
  };
}
