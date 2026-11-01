import {
  interactionSchema,
  type InteractionType,
} from "../learning/interactions/schema";
import type { Response } from "../learning/interactions/engine";
export const visualFamilyByType = {
  singleChoice: "choice",
  multiChoice: "choice",
  bestSummary: "choice",
  misconception: "choice",
  comparison: "compare",
  matching: "match",
  categorisation: "categorise",
  diagramLabel: "diagram",
  sourceMatch: "source",
  conceptRelationship: "relationship",
  map: "map",
  ordering: "order",
  sequence: "sequence",
  isnad: "sourceChain",
  reveal: "reveal",
  shortRecall: "recall",
} as const satisfies Record<InteractionType, string>;
/** Presentation only. Authored labels and stable IDs stay unchanged; no answer is inferred. */
export function getLearningVisual(raw: unknown) {
  const parsed = interactionSchema.safeParse(raw);
  if (!parsed.success) return null;
  const a = parsed.data;
  return {
    interactionId: a.id,
    conceptIds: a.conceptIds,
    family: visualFamilyByType[a.type],
    accessibilityDescription: a.prompt,
    activity: a,
  };
}
export function moveVisualItem(
  order: readonly string[],
  fixedIds: readonly string[],
  id: string,
  delta: -1 | 1,
): string[] {
  const next = [...order],
    i = next.indexOf(id);
  if (i < 0 || fixedIds.includes(id)) return next;
  let target = i + delta;
  while (target >= 0 && target < next.length && fixedIds.includes(next[target]))
    target += delta;
  if (target < 0 || target >= next.length) return next;
  [next[i], next[target]] = [next[target], next[i]];
  return next;
}
export function selectVisualOption(
  type: InteractionType,
  response: Response,
  id: string,
): Partial<Response> {
  return {
    selected:
      type === "multiChoice"
        ? response.selected?.includes(id)
          ? response.selected.filter((x) => x !== id)
          : [...(response.selected ?? []), id]
        : [id],
  };
}
export const visualMotionDuration = (reduced: boolean) => (reduced ? 0 : 220);
