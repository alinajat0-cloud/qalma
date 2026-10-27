import { z } from "zod";
import {
  interactionSchema,
  depthSchema,
  type LessonInteraction,
} from "./schema";
export type Understanding =
  "incorrect" | "incomplete" | "acceptable" | "strong";
export type Response = {
  selected?: string[];
  assignments?: Record<string, string>;
  order?: string[];
  revealed?: string[];
  text?: string;
  understanding?: Understanding;
};
export const signalSchema = z
  .object({
    lessonId: z.string(),
    interactionId: z.string(),
    conceptIds: z.array(z.string()),
    interactionType: z.string(),
    depth: depthSchema,
    correct: z.boolean().nullable(),
    understanding: z.enum(["incorrect", "incomplete", "acceptable", "strong"]),
    attempts: z.number().int().positive(),
    responseTime: z.number().nonnegative(),
    struggled: z.boolean(),
    reviewEligible: z.boolean(),
    misconceptionIds: z.array(z.string()),
    completedAt: z.string().datetime(),
  })
  .strict();
export type InteractionSignal = z.infer<typeof signalSchema>;
export function evaluateInteraction(raw: unknown, response: Response) {
  const parsed = interactionSchema.safeParse(raw);
  if (!parsed.success)
    return {
      valid: false,
      complete: false,
      correct: null,
      understanding: "incomplete" as Understanding,
      misconceptionIds: [] as string[],
    };
  const a = parsed.data;
  let complete = false,
    correct: boolean | null = false,
    understanding: Understanding = "incomplete";
  let misconceptionIds: string[] = [];
  if ("options" in a) {
    const ids = response.selected ?? [];
    complete =
      ids.length > 0 &&
      new Set(ids).size === ids.length &&
      ids.every((id) => a.options.some((o) => o.id === id)) &&
      (a.type === "multiChoice" || ids.length === 1);
    correct =
      complete &&
      ids.length === a.correctIds.length &&
      ids.every((id) => a.correctIds.includes(id));
    misconceptionIds = a.options
      .filter((o) => ids.includes(o.id) && o.misconceptionId)
      .map((o) => o.misconceptionId!);
  } else if ("targets" in a) {
    complete = a.items.every((i) =>
      a.targets.some((t) => t.id === response.assignments?.[i.id]),
    );
    correct =
      complete &&
      a.items.every((i) => response.assignments?.[i.id] === i.targetId);
  } else if ("correctOrder" in a) {
    const ids = response.order ?? [];
    complete =
      ids.length === a.items.length &&
      new Set(ids).size === ids.length &&
      ids.every((id) => a.items.some((i) => i.id === id)) &&
      a.fixedIds.every((id) => ids.indexOf(id) === a.correctOrder.indexOf(id));
    correct = complete && ids.every((id, i) => a.correctOrder[i] === id);
  } else if (a.type === "reveal") {
    complete = a.items.every((i) => response.revealed?.includes(i.id));
    correct = null;
  } else if (a.type === "shortRecall") {
    complete = Boolean(response.text?.trim() && response.understanding);
    correct = null;
    understanding = response.understanding ?? "incomplete";
  }
  if (a.type !== "shortRecall")
    understanding = !complete
      ? "incomplete"
      : correct === false
        ? "incorrect"
        : "acceptable";
  return { valid: true, complete, correct, understanding, misconceptionIds };
}
export function makeSignal(
  a: LessonInteraction,
  lessonId: string,
  response: Response,
  attempts: number,
  started: number,
  at = new Date(),
): InteractionSignal | null {
  const r = evaluateInteraction(a, response);
  if (!r.valid || !r.complete) return null;
  return signalSchema.parse({
    lessonId,
    interactionId: a.id,
    conceptIds: a.primaryConceptId ? [a.primaryConceptId] : a.conceptIds,
    interactionType: a.type,
    depth: a.depth,
    correct: r.correct,
    understanding: r.understanding,
    attempts,
    responseTime: Math.max(0, at.getTime() - started),
    struggled:
      r.correct === false ||
      attempts > 1 ||
      ["incorrect", "incomplete"].includes(r.understanding),
    reviewEligible: a.reviewEligible,
    misconceptionIds: r.misconceptionIds,
    completedAt: at.toISOString(),
  });
}
export function canAdvanceInteraction(
  a: LessonInteraction,
  signal?: InteractionSignal,
) {
  return (
    interactionSchema.safeParse(a).success &&
    (!a.required ||
      Boolean(
        signal &&
        signal.interactionId === a.id &&
        signal.depth === a.depth &&
        (!a.essential || signal.correct === true),
      ))
  );
}
export function answerKey(a: LessonInteraction): string[] {
  if ("options" in a)
    return a.options
      .filter((o) => a.correctIds.includes(o.id))
      .map((o) => o.label);
  if ("targets" in a)
    return a.items.map(
      (i) =>
        `${i.label} → ${a.targets.find((t) => t.id === i.targetId)!.label}`,
    );
  if ("correctOrder" in a)
    return a.correctOrder.map(
      (id, n) => `${n + 1}. ${a.items.find((i) => i.id === id)!.label}`,
    );
  return a.type === "shortRecall" ? [a.reference] : [];
}

/** Preserve fixed pieces without accidentally sorting all the remaining pieces. */
export function initialOrder(a: LessonInteraction): string[] {
  if (!("correctOrder" in a)) return [];
  const available = a.items.filter((item) => !a.fixedIds.includes(item.id));
  let cursor = 0;
  return a.correctOrder.map((id) =>
    a.fixedIds.includes(id) ? id : available[cursor++].id,
  );
}
