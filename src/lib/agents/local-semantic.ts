/** Optional offline evaluator for the admin CLI; not bundled into any public route. */
export async function loadLocalEvaluator() {
  const { AutoTokenizer, AutoModelForSequenceClassification, env } =
    await import("@huggingface/transformers");
  env.allowLocalModels = false;
  const id = "Xenova/nli-deberta-v3-xsmall";
  const [tokenizer, model] = await Promise.all([
    AutoTokenizer.from_pretrained(id),
    AutoModelForSequenceClassification.from_pretrained(id, { dtype: "q8" }),
  ]);
  return {
    dispose: () => model.dispose(),
    evaluate: async (answer: string, claims: string[]) => {
      const scores = [];
      for (const claim of claims) {
        const result = await model(
          tokenizer(answer, {
            text_pair: claim,
            truncation: true,
            max_length: 384,
          }),
        );
        const logits = result.logits.tolist()[0] as number[];
        const exps = logits.map((x) => Math.exp(x - Math.max(...logits))),
          sum = exps.reduce((a, b) => a + b, 0);
        const labels = (
          model.config as unknown as { id2label: Record<string, string> }
        ).id2label;
        const values = Object.fromEntries(
          exps.map((x, i) => [labels[String(i)].toLowerCase(), x / sum]),
        );
        scores.push({
          entailment: values.entailment,
          contradiction: values.contradiction,
          neutral: values.neutral,
        });
      }
      return scores;
    },
  };
}
