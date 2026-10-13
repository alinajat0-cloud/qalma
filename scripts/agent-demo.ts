import { qalmaAgent } from "../src/lib/agents/qalma-agent";
import { getAgentProvider, getEmbedder } from "../src/lib/ai/agent-provider";
import { FileReviewQueue } from "../src/lib/agents/file-review-queue";
import { loadLocalEvaluator } from "../src/lib/agents/local-semantic";
const [task = "ask", ...parts] = process.argv.slice(2);
const question =
  parts.join(" ") || "What is the difference between Hajj and Umrah?";
const dependencies = {
  provider: getAgentProvider(),
  embedder: getEmbedder(),
  flags: { ask: true, research: true, tutor: true, ingestion: true },
};
if (task === "ask" || task === "research")
  console.log(
    JSON.stringify(await qalmaAgent({ task, question }, dependencies), null, 2),
  );
else if (task === "ingestion")
  console.log(
    JSON.stringify(
      await qalmaAgent(
        { task, query: question },
        { ...dependencies, queue: new FileReviewQueue(".qalma/review") },
      ),
      null,
      2,
    ),
  );
else if (task === "tutor") {
  const evaluator = await loadLocalEvaluator();
  try {
    console.log(
      JSON.stringify(
        await qalmaAgent(
          {
            task,
            input: {
              passage:
                "Teachers and students transmitted knowledge through both oral teaching and written texts. Oral teaching and written texts continued to work together.",
              question: "How did oral and written learning work together?",
              answer:
                parts.join(" ") ||
                "Books weren’t passed on only by copying them. Teachers also read them aloud and students learned through both methods.",
              sourceContext:
                "Original Qalma teaching example about manuscript transmission; source review pending.",
              expectedConcepts: [
                {
                  id: "oral-written",
                  statement:
                    "Teachers and students used both oral teaching and written texts to transmit knowledge.",
                  explanation:
                    "Oral teaching and written texts supported transmission together.",
                },
              ],
            },
          },
          { ...dependencies, evaluator: evaluator.evaluate },
        ),
        null,
        2,
      ),
    );
  } finally {
    await evaluator.dispose();
  }
} else throw new Error("Choose ask, research, tutor or ingestion");
