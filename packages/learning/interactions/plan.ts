import type { LessonBlock } from "../lesson-blocks";
import { getActivityProvenance } from "../governance/public";
import type { resolveLesson } from "../variants";
import {
  interactionSchema,
  type Depth,
  type LessonInteraction,
} from "./schema";
import { canAdvanceInteraction, type InteractionSignal } from "./engine";
export type LearningStep =
  | { id: string; type: "teaching"; block: LessonBlock }
  | { id: string; type: "interaction"; activity: LessonInteraction };
type Lesson = NonNullable<ReturnType<typeof resolveLesson>>;
/** Legacy concept IDs are already stable glossary keys. Keep them to preserve reviews. */
export function lessonPlan(lesson: Lesson, depth: Depth): LearningStep[] {
  const base = {
    conceptIds: lesson.conceptIds,
    sourceIds: lesson.sourceIds,
    depth,
    required: true,
    reviewEligible: true,
    essential: false,
  };
  const steps: LearningStep[] = [];
  const activity = (a: LessonInteraction) =>
    steps.push({ id: a.id, type: "interaction", activity: a });
  const pilot = [
    "foundations-islam",
    "hadith-hadith",
    "schools-fiqh",
    "schools-madhhab",
  ].includes(lesson.id);
  const misconceptions: Record<string, string> = {
    "schools-fiqh": "fiqh.personal-preference-is-ijtihad",
    "schools-madhhab": "madhhab.only-four-legal-traditions",
    "character-ikhlas": "ikhlas.platform-can-score-sincerity",
  };
  let final: LessonInteraction | undefined;
  let recall: Extract<LessonBlock, { type: "shortRecall" }> | undefined;
  for (const block of lesson.blocks) {
    if (block.type === "shortRecall") {
      recall = block;
      continue;
    }
    if (block.type === "multipleChoice" || block.type === "trueFalse") {
      const options =
        block.type === "trueFalse" ? ["True", "False"] : block.options;
      const correct =
        block.type === "trueFalse" ? (block.correct ? 0 : 1) : block.correct;
      final = {
        ...base,
        id: block.id,
        type: block.type === "trueFalse" ? "misconception" : "bestSummary",
        prompt: block.title,
        options: options.map((label, i) => ({
          id: String(i),
          label,
          ...(block.type === "trueFalse" &&
          i !== correct &&
          misconceptions[lesson.id]
            ? { misconceptionId: misconceptions[lesson.id] }
            : {}),
        })),
        correctIds: [String(correct)],
        feedback: block.explanation,
      };
      continue;
    }
    steps.push({ id: block.id, type: "teaching", block });
    // Reuse the existing authored comparison as both teaching and activity evidence.
    if (pilot && block.type === "comparison") {
      const items = block.items.map((x, i) => ({
        id: `part-${i}`,
        label: x.label,
        targetId: `meaning-${i}`,
      }));
      const targets = block.items
        .map((x, i) => ({ id: `meaning-${i}`, label: x.detail }))
        .reverse();
      if (depth === "deeper") {
        // No invented positions: select the distinction already taught by this comparison.
        activity({
          ...base,
          id: `${block.id}-reason`,
          type: "comparison",
          prompt: `Which description belongs to ${block.items[0].label}?`,
          options: block.items.map((x, i) => ({
            id: String(i),
            label: x.detail,
          })),
          correctIds: ["0"],
          feedback: block.items.map((x) => `${x.label}: ${x.detail}`).join(" "),
        });
      } else {
        activity({
          ...base,
          id: `${block.id}-match`,
          type: depth === "comfortable" ? "categorisation" : "matching",
          prompt:
            depth === "comfortable"
              ? "Assign each idea to its description."
              : "Connect each idea with its meaning.",
          items,
          targets,
          feedback: block.items.map((x) => `${x.label}: ${x.detail}`).join(" "),
        });
      }
    }
    if (pilot && block.type === "relationship" && depth !== "foundation") {
      const items = block.nodes.map((label, i) => ({ id: String(i), label }));
      activity({
        ...base,
        id: `${block.id}-order`,
        type:
          lesson.id === "hadith-hadith"
            ? depth === "deeper"
              ? "sequence"
              : "isnad"
            : "ordering",
        prompt: "Rebuild the relationship you just explored.",
        items: [...items].reverse(),
        correctOrder: items.map((x) => x.id),
        fixedIds: depth === "deeper" ? [items[0].id] : [],
        qualification: block.body,
        feedback: block.body,
      });
    }
  }
  if (lesson.id === "hadith-hadith" && depth === "comfortable") {
    const context = steps.findIndex((s) => s.id === "context");
    const original = lesson.blocks.find((b) => b.type === "multipleChoice");
    if (original?.type === "multipleChoice")
      steps.splice(context + 1, 0, {
        id: "chain-limit",
        type: "interaction",
        activity: {
          ...base,
          id: "chain-limit",
          type: "misconception",
          prompt: "Does naming a chain alone establish reliability?",
          options: [
            {
              id: "yes",
              label: "Yes",
              misconceptionId: "hadith.chain-alone-proves-reliability",
            },
            { id: "no", label: "No" },
          ],
          correctIds: ["no"],
          feedback: original.explanation,
        },
      });
  }
  // A small non-assessed reveal adds terminology support without another quiz.
  if (pilot && depth === "foundation") {
    const comparison = lesson.blocks.find((b) => b.type === "comparison");
    if (comparison?.type === "comparison") {
      const reveal: LearningStep = {
        id: "connections-reveal",
        type: "interaction",
        activity: interactionSchema.parse({
          ...base,
          id: "connections-reveal",
          type: "reveal",
          prompt: "Bring the two ideas together.",
          reviewEligible: false,
          items: comparison.items.map((x, i) => ({
            id: String(i),
            label: x.label,
            explanation: x.detail,
          })),
          feedback: "Keep the distinction in mind as you continue.",
        }),
      };
      // Insert before the final source context, separated from the first activity by teaching.
      steps.splice(Math.max(1, steps.length - 1), 0, reveal);
    }
  }
  if (!final) {
    // Existing glossary definition, not generated distractors or new religious claims.
    final = {
      ...base,
      id: "definition-check",
      type: "matching",
      prompt: "Connect the term to its meaning.",
      items: [
        { id: lesson.term.id, label: lesson.term.title, targetId: "meaning" },
      ],
      targets: [
        { id: "context", label: lesson.term.usageNote },
        { id: "meaning", label: lesson.term.meaning },
      ],
      feedback: lesson.term.meaning,
    };
  }
  activity(final);
  if (recall)
    activity({
      ...base,
      id: recall.id,
      type: "shortRecall",
      prompt: recall.title,
      reference: recall.reference,
      feedback:
        "Compare the ideas, not the exact wording. Your own assessment helps plan another look.",
      required: pilot && depth === "deeper",
    });
  return steps.map((step) =>
    step.type === "interaction"
      ? {
          ...step,
          activity: {
            ...step.activity,
            provenance: getActivityProvenance(
              lesson.id,
              step.activity.conceptIds,
              step.activity.sourceIds,
            ),
          },
        }
      : step,
  );
}
export type LessonSession = { reached: string[]; signals: InteractionSignal[] };
export function planComplete(plan: LearningStep[], session: LessonSession) {
  return plan.every((s) =>
    s.type === "teaching"
      ? session.reached.includes(s.id)
      : canAdvanceInteraction(
          s.activity,
          session.signals.findLast(
            (a) => a.interactionId === s.id && a.depth === s.activity.depth,
          ),
        ),
  );
}
/** Preserve common blocks, but do not count another depth's activity as completed. */
export function resumePlan(plan: LearningStep[], blockId?: string) {
  return Math.max(
    0,
    plan.findIndex((s) => s.id === blockId),
  );
}
