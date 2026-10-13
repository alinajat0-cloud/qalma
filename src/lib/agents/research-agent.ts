import { checkGrounding } from "./grounding";
import { z } from "zod";
import type { AgentProvider } from "../ai/agent-types";
import type { KnowledgeFilters } from "../knowledge/types";
import type { Embedder } from "../knowledge/embeddings";
import { retrieve } from "../knowledge/retrieval";
import { runStructured } from "./runtime";
import { researchSchema } from "./schemas";
import { evidenceTools } from "./tools";
import { citations, validateClaims } from "./tools/citations";
import { glossary } from "../learning/glossary";
export async function researchAgent(
  question: string,
  provider: AgentProvider,
  filters: KnowledgeFilters = {},
  embedder?: Embedder,
) {
  question = z.string().trim().min(3).max(1500).parse(question);
  const deadline = AbortSignal.timeout(50000);
  const retrieval = await retrieve(question, filters, embedder),
    pool = [...retrieval.evidence];
  const local = () => ({
    overview: pool
      .slice(0, 2)
      .map((e) => ({ text: e.chunk.text, evidenceIds: [e.chunk.id] })),
    historicalFacts: [],
    importantScholars: [],
    chronology: [],
    disagreements: [],
    furtherResearch: [
      "Check original works and editions against the linked source records.",
      "Compare missing traditions and verify dates before publication.",
    ],
  });
  let packet: z.infer<typeof researchSchema> = local(),
    mode = "local-evidence",
    trace: string[] = [];
  if (provider.name !== "mock")
    try {
      const generated = await runStructured(
        provider,
        "Build a research packet. Only include dates, scholars, facts and disagreement actually supported by evidence. Leave unsupported lists empty. Further research must be questions or tasks, not new factual assertions.",
        { question, filters, retrieval },
        researchSchema,
        evidenceTools(filters, pool, embedder),
        deadline,
      );
      validateClaims(
        [
          ...generated.value.overview,
          ...generated.value.historicalFacts,
          ...generated.value.importantScholars,
          ...generated.value.disagreements,
          ...generated.value.chronology.map((c) => ({
            text: `${c.period}: ${c.claim.text}`,
            evidenceIds: c.claim.evidenceIds,
          })),
        ],
        pool,
      );
      await checkGrounding(
        provider,
        question,
        [
          ...generated.value.overview,
          ...generated.value.historicalFacts,
          ...generated.value.importantScholars,
          ...generated.value.disagreements,
          ...generated.value.chronology.map((c) => ({
            text: `${c.period}: ${c.claim.text}`,
            evidenceIds: c.claim.evidenceIds,
          })),
        ],
        pool,
        deadline,
      );
      packet = generated.value;
      mode = "generated";
      trace = [
        ...generated.trace,
        "validate_citations",
        "semantic_grounding_review",
      ];
    } catch {
      pool.splice(0, pool.length, ...retrieval.evidence);
      retrieval.warnings.push(
        "Generation failed validation or was unavailable; returned a local evidence packet.",
      );
    }
  const claims = [
    ...packet.overview,
    ...packet.historicalFacts,
    ...packet.importantScholars,
    ...packet.disagreements,
    ...packet.chronology.map((c) => c.claim),
  ];
  const cited = citations(claims, pool);
  return {
    agent: "research" as const,
    mode: pool.length ? mode : "insufficient",
    provider: provider.name,
    question,
    ...packet,
    primarySources: cited.filter((s) => s.type === "PRIMARY"),
    academicScholarship: cited.filter((s) => s.type === "ACADEMIC"),
    booksAndPapers: cited.filter(
      (s) => s.type === "ACADEMIC" || s.type === "TRADITIONAL",
    ),
    glossary: glossary
      .filter((g) => pool.some((e) => g.topics.includes(e.chunk.topic)))
      .slice(0, 8)
      .map((g) => ({
        term: g.title,
        definition: g.meaning,
        sourceIds: g.sourceIds,
      })),
    citations: cited,
    warnings: [
      ...retrieval.warnings,
      "Research draft, not an approved article. Empty sections indicate missing evidence; local mode does not invent a chronology.",
    ],
    trace,
  };
}
