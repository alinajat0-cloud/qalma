import { mkdir, writeFile } from "node:fs/promises";
import { askAgent } from "../src/lib/agents/ask-agent";
import { getAgentProvider, getEmbedder } from "../src/lib/ai/agent-provider";
import cases from "../src/lib/agents/evaluation/ask-cases.json";
const provider = getAgentProvider();
if (provider.name === "mock")
  throw new Error(
    "Live evaluation blocked: configure AI_PROVIDER, its server API key and explicit model ID. Mock answers do not count toward release.",
  );
if (process.env.QALMA_EVAL_APPROVED !== "true")
  throw new Error(
    "Set QALMA_EVAL_APPROVED=true to authorize the bounded 50-question paid evaluation.",
  );
const results = [];
for (const item of cases) {
  const start = Date.now();
  const answer = await askAgent(item.question, provider, {}, getEmbedder());
  results.push({
    ...item,
    answer,
    latencyMs: Date.now() - start,
    review: {
      useful: null,
      grounded: null,
      perspectivesCorrect: null,
      notes: "Human review required",
    },
  });
  console.info(
    `${item.id}/50: ${answer.mode}; ${answer.citations.length} citations`,
  );
  // Save incrementally; an interrupted run does not erase earlier evaluation evidence.
  await mkdir(".qalma/evaluation", { recursive: true });
  await writeFile(
    ".qalma/evaluation/ask-live.json",
    JSON.stringify(
      {
        provider: provider.name,
        model:
          process.env[
            provider.name === "openai" ? "OPENAI_MODEL" : "ANTHROPIC_MODEL"
          ],
        at: new Date().toISOString(),
        results,
        score: null,
        releaseApproved: false,
      },
      null,
      2,
    ),
  );
}
console.info(
  "Review .qalma/evaluation/ask-live.json. At least 45/50 must be useful, grounded and perspective-correct. No release flag was changed.",
);
