import assert from "node:assert/strict";
import { loadLocalEvaluator } from "../src/lib/agents/local-semantic";
import { loadLocalEmbedder } from "../src/lib/knowledge/local-embeddings";
import { CachedCorpusEmbedder } from "../src/lib/knowledge/cached-embeddings";
import { tutorAgent } from "../src/lib/agents/tutor-agent";
import { MockAgentProvider } from "../src/lib/ai/agent-mock";
import { retrieve } from "../src/lib/knowledge/retrieval";
const nli = await loadLocalEvaluator();
try {
  for (const [name, answer, expected] of [
    [
      "paraphrase",
      "Books weren’t passed on only by copying them. Teachers also read them aloud and students learned through both methods.",
      "understood",
    ],
    [
      "contradiction",
      "Once books were written, oral teaching stopped and manuscripts were only copied silently.",
      "corrections",
    ],
    [
      "unrelated",
      "I like to visit the mountains when the weather is nice.",
      "revisit",
    ],
  ] as const) {
    const result = await tutorAgent(
      {
        passage: "Oral teaching and written texts continued to work together.",
        question: "How did people transmit knowledge?",
        answer,
        sourceContext: "Original Qalma editorial example.",
        expectedConcepts: [
          {
            id: "together",
            statement:
              "Oral teaching and written texts continued to work together.",
            explanation: "Transmission combined oral and written learning.",
          },
        ],
      },
      new MockAgentProvider(),
      nli.evaluate,
    );
    assert.equal(result.mode, "semantic");
    assert.equal(result[expected].length, 1);
    console.log(
      JSON.stringify({
        case: name,
        backend: result.backend,
        result: expected,
        passed: true,
      }),
    );
  }
} finally {
  await nli.dispose();
}
const semantic = await loadLocalEmbedder();
try {
  const r = await retrieve(
    "How do people cleanse themselves before worship?",
    {},
    new CachedCorpusEmbedder(semantic.embedder),
  );
  assert.equal(r.mode, "hybrid");
  assert(
    r.evidence[0].chunk.topic === "wudu" ||
      r.evidence[0].chunk.topic === "daily-prayer",
  );
  console.log(
    JSON.stringify({
      case: "semantic retrieval",
      mode: r.mode,
      topics: r.evidence.map((e) => e.chunk.topic),
      passed: true,
    }),
  );
} finally {
  await semantic.dispose();
}
