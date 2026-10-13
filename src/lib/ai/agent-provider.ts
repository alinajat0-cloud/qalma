import "server-only";
import { OpenAIProvider, OpenAIEmbedder } from "./openai";
import { AnthropicProvider } from "./anthropic";
import { MockAgentProvider } from "./agent-mock";
import { CachedCorpusEmbedder } from "../knowledge/cached-embeddings";
import { ProviderError } from "./http";
export function getAgentProvider(
  env: Record<string, string | undefined> = process.env,
) {
  switch (env.AI_PROVIDER ?? "mock") {
    case "mock":
      return new MockAgentProvider();
    case "openai":
      return new OpenAIProvider(
        env.OPENAI_API_KEY ?? "",
        env.OPENAI_MODEL ?? "",
      );
    case "anthropic":
      return new AnthropicProvider(
        env.ANTHROPIC_API_KEY ?? "",
        env.ANTHROPIC_MODEL ?? "",
      );
    default:
      throw new ProviderError("configuration");
  }
}
let embeddingCache:
  { key: string; model: string; embedder: CachedCorpusEmbedder } | undefined;
export function getEmbedder(
  env: Record<string, string | undefined> = process.env,
) {
  if (!env.OPENAI_EMBEDDING_MODEL) return undefined;
  const key = env.OPENAI_API_KEY ?? "",
    model = env.OPENAI_EMBEDDING_MODEL;
  if (
    !embeddingCache ||
    embeddingCache.key !== key ||
    embeddingCache.model !== model
  )
    embeddingCache = {
      key,
      model,
      embedder: new CachedCorpusEmbedder(new OpenAIEmbedder(key, model)),
    };
  return embeddingCache.embedder;
}
