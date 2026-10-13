import { z } from "zod";
import { retrieve } from "../../knowledge/retrieval";
import type { Evidence, KnowledgeFilters } from "../../knowledge/types";
import type { Embedder } from "../../knowledge/embeddings";
import { glossary } from "../../learning/glossary";
import { topics } from "../../content/corpus";
import { normalize } from "../../knowledge/normalize";
import type { AgentTool } from "../runtime";
const querySchema = z.object({ query: z.string().min(2).max(500) }).strict();
/** Tools are read-only and request-scoped; models cannot loosen the caller's filters. */
export function evidenceTools(
  filters: KnowledgeFilters,
  pool: Evidence[],
  embedder?: Embedder,
): AgentTool[] {
  const kinds = ["sources", "quran", "hadith", "tafsir", "scholarship"];
  return kinds.map((name) => ({
    definition: {
      name: `search_${name}`,
      description: `Search trusted ${name} evidence. Returns original editorial notes plus source metadata, never verbatim scripture. Empty results identify a coverage gap.`,
      parameters: z.toJSONSchema(querySchema) as Record<string, unknown>,
    },
    execute: async (input: unknown) => {
      const { query } = querySchema.parse(input);
      const r = await retrieve(query, filters, embedder);
      const hits = r.evidence.filter(
        (e) =>
          name === "sources" ||
          (name === "quran" && e.sources.some((s) => s.genre === "Qur’an")) ||
          (name === "hadith" && e.sources.some((s) => s.genre === "Hadith")) ||
          (name === "tafsir" && e.chunk.topic === "tafsir") ||
          (name === "scholarship" &&
            e.sources.some(
              (s) =>
                s.source_type === "ACADEMIC" || s.source_type === "TRADITIONAL",
            )),
      );
      for (const e of hits)
        if (!pool.some((p) => p.chunk.id === e.chunk.id)) pool.push(e);
      return { evidence: hits, warnings: r.warnings };
    },
  }));
}
export const glossaryTool: AgentTool = {
  definition: {
    name: "lookup_glossary",
    description:
      "Look up original Qalma terminology notes. Definitions remain pending specialist review.",
    parameters: z.toJSONSchema(querySchema) as Record<string, unknown>,
  },
  execute: async (args) => {
    const q = normalize(querySchema.parse(args).query);
    return glossary.filter((g) =>
      [g.title, g.id, ...g.aliases].some((a) => normalize(a) === q),
    );
  },
};
export const topicGraphTool: AgentTool = {
  definition: {
    name: "topic_graph",
    description:
      "Find local topic and reading destinations; a route is not religious evidence.",
    parameters: z.toJSONSchema(querySchema) as Record<string, unknown>,
  },
  execute: async (args) => {
    const q = normalize(querySchema.parse(args).query);
    return topics
      .filter(
        (t) =>
          normalize(t.title).includes(q) ||
          t.aliases.some((a) => normalize(a) === q),
      )
      .map((t) => ({ slug: t.slug, title: t.title, sourceIds: t.sourceIds }));
  },
};
export function userLearningTool(context: {
  due: number;
  recentTopics: string[];
}): AgentTool {
  return {
    definition: {
      name: "user_learning",
      description:
        "Read only the caller-supplied learning summary. No database lookup or write access.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
      },
    },
    execute: async (args) => {
      z.object({}).strict().parse(args);
      return {
        due: Math.max(0, Math.min(1000, context.due)),
        recentTopics: context.recentTopics.slice(0, 10),
      };
    },
  };
}
