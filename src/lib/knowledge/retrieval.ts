import { knowledgeChunks, knowledgeSources } from "./catalog";
import { normalize, keywords } from "./normalize";
import { explicitIntent } from "../ask/intents";
import { filtersSchema, type KnowledgeFilters, type Retrieval } from "./types";
import { matchesSource, authorityBoost } from "./ranking";
import { cosine, type Embedder } from "./embeddings";
export async function retrieve(
  query: string,
  filters: KnowledgeFilters = {},
  embedder?: Embedder,
): Promise<Retrieval> {
  filtersSchema.parse(filters);
  const q = normalize(query),
    words = keywords(q),
    intent = explicitIntent(q);
  const warnings: string[] = [];
  let vectors: number[][] | undefined;
  if (embedder)
    try {
      vectors = await embedder.embed([
        q,
        ...knowledgeChunks.map((c) => `${c.title}. ${c.text}`),
      ]);
      if (vectors.length !== knowledgeChunks.length + 1)
        throw new Error("Incomplete embeddings");
      vectors.forEach((v) => cosine(vectors![0], v));
    } catch {
      vectors = undefined;
      warnings.push(
        "Semantic retrieval unavailable; using keyword and concept aliases.",
      );
    }
  const historical =
    /history|historical|andalus|ideas travel|ghazali|science/.test(q);
  const ranked = knowledgeChunks
    .map((chunk, i) => {
      const sources = knowledgeSources.filter((s) =>
        chunk.sourceIds.includes(s.id),
      );
      // A filtered answer must not silently retain a mixed-school editorial synthesis.
      if (
        !sources.length ||
        sources.some((s) => !matchesSource(s, filters)) ||
        sources.length !== chunk.sourceIds.length
      )
        return null;
      const title = normalize(`${chunk.title} ${chunk.topic}`),
        body = normalize(chunk.text);
      const keyword = words.reduce(
        (n, w) =>
          n +
          (` ${title} `.includes(` ${w} `)
            ? 2
            : ` ${body} `.includes(` ${w} `)
              ? 0.3
              : 0),
        0,
      );
      const alias = chunk.aliases.some((a) =>
        ` ${q} `.includes(` ${normalize(a)} `),
      )
        ? 4
        : 0;
      const intentBoost = intent === chunk.topic ? 12 : 0;
      const semantic = vectors ? cosine(vectors[0], vectors[i + 1]) : 0;
      const relevant = keyword + alias + intentBoost;
      if (relevant < 1 && semantic < 0.45) return null;
      return {
        chunk,
        sources,
        score:
          relevant +
          Math.max(0, semantic) * 12 +
          authorityBoost(sources, historical),
      };
    })
    .filter((r) => r !== null)
    .sort((a, b) => b.score - a.score);
  const evidence = ranked.slice(0, 8);
  if (filters.school || filters.tradition)
    warnings.push(
      "Strict perspective filter: unattributed and mixed-perspective commentary is excluded. A small or empty result indicates a coverage gap, not consensus.",
    );
  if (!embedder)
    warnings.push(
      "No embedding backend configured; keyword and alias retrieval is active.",
    );
  return {
    query: q,
    concepts: words,
    evidence,
    mode: vectors ? "hybrid" : "lexical-alias",
    warnings,
  };
}
