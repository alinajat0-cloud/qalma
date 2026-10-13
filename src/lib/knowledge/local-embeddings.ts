import type { Embedder } from "./embeddings";
/** Admin evaluation only: reuse an existing model, never train a new one. */
export async function loadLocalEmbedder() {
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowLocalModels = false;
  const model = await pipeline(
    "feature-extraction",
    "Xenova/all-MiniLM-L6-v2",
    { dtype: "q8" },
  );
  const embedder: Embedder = {
    embed: async (texts) => {
      const vectors: number[][] = [];
      for (let i = 0; i < texts.length; i += 8) {
        const output = await model(
          texts.slice(i, i + 8).map((t) => t.slice(0, 2400)),
          { pooling: "mean", normalize: true },
        );
        vectors.push(...(output.tolist() as number[][]));
      }
      return vectors;
    },
  };
  return { embedder, dispose: () => model.dispose() };
}
