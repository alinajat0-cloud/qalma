import {
  AutoTokenizer,
  AutoModelForSequenceClassification,
  env,
} from "@huggingface/transformers";
env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;
const modelId = "Xenova/nli-deberta-v3-xsmall";
// Natural-language inference: evaluate whether the answer supports or contradicts each cited idea.
let ready:
  | Promise<
      [
        Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>,
        Awaited<
          ReturnType<typeof AutoModelForSequenceClassification.from_pretrained>
        >,
      ]
    >
  | undefined;
let queue = Promise.resolve();
self.onmessage = (
  event: MessageEvent<{ id: number; answer: string; claims: string[] }>,
) => {
  const { id, answer, claims } = event.data;
  queue = queue.then(async () => {
    try {
      ready ??= Promise.all([
        AutoTokenizer.from_pretrained(modelId),
        AutoModelForSequenceClassification.from_pretrained(modelId, {
          dtype: "q8",
          device: "wasm",
          progress_callback: (event: { status: string; progress?: number }) => {
            if (event.status === "progress")
              self.postMessage({
                id,
                loading: true,
                percent: Math.round(event.progress ?? 0),
              });
          },
        }),
      ]);
      const [tokenizer, model] = await ready;
      const scores = [];
      for (const claim of claims) {
        const inputs = tokenizer(answer, {
          text_pair: claim,
          truncation: true,
          max_length: 384,
          padding: true,
        });
        const output = await model(inputs);
        const logits = output.logits.tolist()[0] as number[];
        const max = Math.max(...logits),
          exps = logits.map((x) => Math.exp(x - max)),
          sum = exps.reduce((a, b) => a + b, 0);
        const labels = (
          model.config as unknown as { id2label: Record<string, string> }
        ).id2label;
        const values = Object.fromEntries(
          exps.map((v, i) => [labels[String(i)].toLowerCase(), v / sum]),
        );
        self.postMessage({
          id,
          progress: scores.length + 1,
          total: claims.length,
        });
        scores.push(values);
      }
      self.postMessage({ id, scores });
    } catch (error) {
      console.warn(
        "Qalma tutor model:",
        error instanceof Error ? error.message : "Model inference failed",
      );
      self.postMessage({
        id,
        error:
          "The semantic tutor could not load. Use the source-grounded self-review instead.",
      });
    }
  });
};
