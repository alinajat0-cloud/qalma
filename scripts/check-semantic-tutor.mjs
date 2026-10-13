import {
  AutoTokenizer,
  AutoModelForSequenceClassification,
  env,
} from "@huggingface/transformers";
env.allowLocalModels = false;
const id = "Xenova/nli-deberta-v3-xsmall";
const [tokenizer, model] = await Promise.all([
  AutoTokenizer.from_pretrained(id),
  AutoModelForSequenceClassification.from_pretrained(id, { dtype: "q8" }),
]);
const cases = [
  {
    name: "paraphrase",
    answer:
      "Books weren’t passed on only by copying them. Teachers also read them aloud and students learned through both methods.",
    claim:
      "Teachers and students used both oral teaching and written texts to transmit knowledge.",
    expected: "entailment",
  },
  {
    name: "misconception",
    answer:
      "Once books were written, oral teaching stopped and manuscripts were only copied silently.",
    claim: "Oral teaching and written texts continued to work together.",
    expected: "contradiction",
  },
  {
    name: "irrelevant",
    answer: "I like to visit the mountains when the weather is nice.",
    claim: "Oral teaching and written texts continued to work together.",
    expected: "neutral",
  },
];
for (const c of cases) {
  const out = await model(
    tokenizer(c.answer, {
      text_pair: c.claim,
      truncation: true,
      max_length: 384,
    }),
  );
  const logits = out.logits.tolist()[0],
    m = Math.max(...logits),
    exps = logits.map((x) => Math.exp(x - m)),
    sum = exps.reduce((a, b) => a + b, 0);
  const scores = Object.fromEntries(
    exps.map((x, i) => [model.config.id2label[i], +(x / sum).toFixed(4)]),
  );
  console.log(JSON.stringify({ case: c.name, scores, expected: c.expected }));
  if (Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0] !== c.expected)
    process.exitCode = 1;
}
await model.dispose();
