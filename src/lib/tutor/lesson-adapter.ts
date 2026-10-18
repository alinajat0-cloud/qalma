import { z } from "zod";
import { resolveLesson } from "../../../packages/learning/variants";
import { glossary } from "../../../packages/learning/glossary";
import sources from "../../../packages/learning/sources.json";
import {
  lessonTutorRequestSchema,
  lessonTutorResponseSchema,
} from "../../../packages/learning/tutor-contract";
import type { AgentRequest } from "../agents/qalma-agent";
const assessment = z.object({
  mode: z.literal("semantic"),
  backend: z.literal("llm-semantic"),
  understood: z.array(z.string()).max(5),
  revisit: z.array(z.string()).max(5),
  corrections: z.array(z.string()).max(5),
  copied: z.boolean(),
});
export function canonicalTutorContext(raw: unknown) {
  const request = lessonTutorRequestSchema.parse(raw);
  const lesson = resolveLesson(request.lessonId, request);
  const block = lesson?.blocks.find((b) => b.id === request.blockId);
  if (!lesson || !block) throw new Error("Unknown lesson or block");
  if (request.sourceIds.some((id) => !lesson.sourceIds.includes(id)))
    throw new Error("Source mismatch");
  const references = lesson.sourceIds.map((id) =>
    sources.find((s) => s.id === id),
  );
  if (references.some((s) => !s || s.source_type === "PUBLIC_DISCUSSION"))
    throw new Error("Invalid canonical source");
  const ideas = glossary
    .filter((t) => lesson.conceptIds.includes(t.id))
    .map((t) => ({ id: t.id, statement: t.meaning, explanation: t.meaning }));
  const recall = lesson.blocks.find((b) => b.type === "shortRecall");
  const reference =
    recall?.type === "shortRecall" ? recall.reference : lesson.term.meaning;
  return { request, lesson, block, ideas, reference, references };
}
export async function respondToLesson(
  raw: unknown,
  run: (request: AgentRequest) => Promise<unknown>,
  enabled: boolean,
) {
  const c = canonicalTutorContext(raw);
  const fallback = {
    mode: "self-review" as const,
    text: "Your answer cannot be reliably assessed right now. Compare it with the reference and choose your own review confidence.",
    understood: [],
    toAdd: [],
    corrections: [],
    strongerAnswer: c.reference,
    sourceIds: c.lesson.sourceIds,
    needsScholar: false,
  };
  if (
    c.request.action === "explainDifferently" ||
    c.request.action === "giveExample"
  ) {
    // Selection from canonical authored representations, never an invented ruling.
    const foundation = resolveLesson(c.lesson.id, {
      ...c.request,
      contentDepth: "foundation",
    })!;
    const selected = foundation.blocks.find(
      (b) =>
        b.id ===
        (c.request.action === "giveExample"
          ? "everyday-example"
          : "plain-explanation"),
    );
    const text =
      selected && "body" in selected
        ? selected.body
        : c.request.action === "giveExample"
          ? "An authored example is not available for this lesson yet. Revisit the lesson explanation."
          : "body" in c.block
            ? c.block.body
            : c.lesson.term.meaning;
    return lessonTutorResponseSchema.parse({
      ...fallback,
      mode: "authored",
      text:
        c.request.contentDepth === "deeper"
          ? `${text}\n\n${c.reference}`
          : text,
    });
  }
  if (c.block.type !== "shortRecall")
    throw new Error("Recall action requires a recall block");
  if (
    /\b(fatwa|am I (?:sinful|deviant)|my (?:school|teacher|tradition)|different (?:school|tradition))\b/i.test(
      c.request.learnerText,
    )
  )
    return {
      ...fallback,
      needsScholar: true,
      text: "This may involve a perspective or personal question beyond this introductory lesson. Compare the source context and seek qualified guidance; this response is ungraded.",
    };
  if (!enabled || c.request.learnerText.length < 8) return fallback;
  try {
    const result = assessment.parse(
      await run({
        task: "tutor",
        input: {
          passage: c.reference,
          question: c.block.title,
          answer: c.request.learnerText,
          sourceContext: `Assess only this introductory lesson, not the learner's beliefs or sincerity. Differences among traditions are not automatically misconceptions. No personal fatwas. Editorial specialist review pending. References: ${c.references.map((s) => s!.title).join("; ")}`,
          expectedConcepts: c.ideas,
        },
      }),
    );
    // Only return authored concept text. Do not forward provider-generated explanations or scores.
    const allowed = new Set(c.ideas.map((i) => i.explanation));
    if (
      result.copied ||
      result.understood.some((s) => !allowed.has(s)) ||
      result.revisit.some((s) => !allowed.has(s)) ||
      result.corrections.some(
        (s) => !allowed.has(s.replace("One part may need correcting: ", "")),
      )
    )
      return fallback;
    if (!result.understood.length && !result.corrections.length)
      return fallback;
    return lessonTutorResponseSchema.parse({
      ...fallback,
      mode: "semantic",
      text: "Compare the feedback with the lesson. You decide when to review.",
      understood: result.understood,
      toAdd: result.revisit.slice(0, 1),
      corrections: result.corrections,
    });
  } catch {
    return fallback;
  }
}
