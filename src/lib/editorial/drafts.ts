import { createHash } from "node:crypto";
import type { researchAgent } from "../agents/research-agent";
export function articleDraft(
  packet: Awaited<ReturnType<typeof researchAgent>>,
) {
  if (!packet.citations.length) throw new Error("A draft requires evidence");
  return {
    id: createHash("sha256").update(packet.question).digest("hex"),
    title: packet.question,
    mode: "qalma-edition",
    introduction: packet.overview,
    sections: [
      { title: "Full explanation", claims: packet.historicalFacts },
      { title: "People and ideas", claims: packet.importantScholars },
      { title: "Where scholars differ", claims: packet.disagreements },
    ],
    chronology: packet.chronology,
    sourceIds: packet.citations.map((c) => c.id),
    citations: packet.citations,
    furtherReading: packet.booksAndPapers,
    status: "needs_review",
    generatedWith: packet.mode,
    warnings: packet.warnings,
    rights:
      "Original draft. No external full text was copied. Requires editorial review and title-coverage checks.",
  };
}

export function glossaryDraft(
  packet: Awaited<ReturnType<typeof researchAgent>>,
) {
  if (!packet.citations.length)
    throw new Error("A glossary draft requires evidence");
  return {
    id: createHash("sha256")
      .update(`glossary:${packet.question.toLowerCase()}`)
      .digest("hex"),
    title: packet.question,
    candidateExplanation: packet.overview,
    arabic: null,
    transliteration: null,
    root: null,
    sourceIds: packet.citations.map((c) => c.id),
    citations: packet.citations,
    editorialChecks: [
      "Confirm this is a term, not a question",
      "Verify Arabic, transliteration and root independently",
      "Write and check a concise definition against cited sources",
      "Label differences of usage and tradition",
    ],
    status: "needs_review",
    generatedWith: packet.mode,
    rights: "Original draft notes, not a published definition.",
  };
}
