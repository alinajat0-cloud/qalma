import { env, pipeline } from "@huggingface/transformers";
env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;
// A real pretrained sentence encoder; all questions stay on the reader's device.
const model = pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
  dtype: "q8",
  device: "wasm",
});
let corpus: number[][] | undefined;
self.onmessage = async (
  event: MessageEvent<{
    id: number;
    question: string;
    documents: { slug: string; text: string }[];
  }>,
) => {
  const { id, question, documents } = event.data;
  try {
    const encode = await model;
    if (!corpus)
      corpus = (
        await encode(
          documents.map((d) => d.text),
          { pooling: "mean", normalize: true },
        )
      ).tolist() as number[][];
    const vector = (
      await encode(question, { pooling: "mean", normalize: true })
    ).tolist()[0] as number[];
    const hits = corpus
      .map((v, i) => ({
        slug: documents[i].slug,
        score: v.reduce((sum, n, j) => sum + n * vector[j], 0),
      }))
      .sort((a, b) => b.score - a.score);
    self.postMessage({ id, hits });
  } catch {
    self.postMessage({
      id,
      error: "Embedding model unavailable; using the local concept index.",
    });
  }
};
