import { z } from "zod";
export const depthSchema = z.enum(["foundation", "comfortable", "deeper"]);
export type Depth = z.infer<typeof depthSchema>;
const text = z.string().trim().min(1).max(1600);
const item = z.object({ id: text, label: text });
const base = {
  id: text,
  conceptIds: z.array(text).min(1),
  primaryConceptId: text.optional(),
  supportingConceptIds: z.array(text).optional(),
  sourceIds: z.array(text).min(1),
  provenance: z
    .object({
      lessonId: text,
      contentVersion: text.optional(),
      claimIds: z.array(text),
      sourceIds: z.array(text),
      coverage: z.enum(["verified", "pending"]),
    })
    .optional(),
  prompt: text,
  feedback: text,
  required: z.boolean().default(true),
  depth: depthSchema,
  reviewEligible: z.boolean().default(true),
  essential: z.boolean().default(false),
};
const choice = z.object({
  ...base,
  type: z.enum([
    "singleChoice",
    "multiChoice",
    "bestSummary",
    "misconception",
    "comparison",
  ]),
  options: z.array(item.extend({ misconceptionId: text.optional() })).min(2),
  correctIds: z.array(text).min(1),
});
const assignment = z.object({
  ...base,
  type: z.enum([
    "matching",
    "categorisation",
    "diagramLabel",
    "sourceMatch",
    "conceptRelationship",
    "map",
  ]),
  items: z.array(item.extend({ targetId: text })).min(1),
  targets: z.array(item).min(2),
  // Authored coordinates are optional; the labelled list remains the accessible control.
  points: z
    .array(
      z.object({
        itemId: text,
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
      }),
    )
    .optional(),
  qualification: text.optional(),
});
const order = z.object({
  ...base,
  type: z.enum(["ordering", "sequence", "isnad"]),
  items: z.array(item).min(2),
  correctOrder: z.array(text).min(2),
  fixedIds: z.array(text).default([]),
  qualification: text,
});
const reveal = z.object({
  ...base,
  type: z.literal("reveal"),
  items: z.array(item.extend({ explanation: text })).min(1),
});
const recall = z.object({
  ...base,
  type: z.literal("shortRecall"),
  reference: text,
});
export const interactionSchema = z
  .discriminatedUnion("type", [choice, assignment, order, reveal, recall])
  .superRefine((v, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const unique = (ids: string[]) => new Set(ids).size === ids.length;
    if (!unique(v.conceptIds) || !unique(v.sourceIds))
      fail("Duplicate evidence or concept IDs");
    if (v.primaryConceptId && !v.conceptIds.includes(v.primaryConceptId))
      fail("Primary target must be a referenced concept");
    if (
      v.supportingConceptIds &&
      (!unique(v.supportingConceptIds) ||
        v.supportingConceptIds.includes(v.primaryConceptId ?? "") ||
        v.supportingConceptIds.some((id) => !v.conceptIds.includes(id)))
    )
      fail("Invalid supporting concepts");
    if ("options" in v) {
      const ids = v.options.map((x) => x.id);
      if (
        !unique(ids) ||
        !unique(v.correctIds) ||
        v.correctIds.some((id) => !ids.includes(id))
      )
        fail("Invalid answer IDs");
      if (v.type !== "multiChoice" && v.correctIds.length !== 1)
        fail("Single choice requires one answer");
    }
    if ("items" in v && !unique(v.items.map((x) => x.id)))
      fail("Duplicate item IDs");
    if ("targets" in v) {
      const ids = v.targets.map((x) => x.id);
      if (!unique(ids) || v.items.some((x) => !ids.includes(x.targetId)))
        fail("Invalid target IDs");
      if (v.points?.some((p) => !v.items.some((i) => i.id === p.itemId)))
        fail("Unknown map item");
    }
    if ("correctOrder" in v) {
      const ids = v.items.map((x) => x.id);
      if (
        !unique(v.correctOrder) ||
        ids.length !== v.correctOrder.length ||
        ids.some((id) => !v.correctOrder.includes(id))
      )
        fail("Order must include every item exactly once");
      if (!unique(v.fixedIds) || v.fixedIds.some((id) => !ids.includes(id)))
        fail("Invalid fixed pieces");
    }
    if (v.type === "shortRecall" && v.essential)
      fail("Self-assessed recall cannot require an exact answer");
  });
export type LessonInteraction = z.infer<typeof interactionSchema>;
export type InteractionType = LessonInteraction["type"];
export const objectives = {
  distinction: ["matching", "categorisation", "bestSummary"],
  chronology: ["ordering", "sequence"],
  understanding: ["bestSummary", "misconception", "comparison"],
  transmission: ["isnad", "sequence", "comparison"],
  geography: ["map", "reveal"],
  reasoning: ["comparison", "shortRecall", "conceptRelationship"],
  provenance: ["sourceMatch"],
} as const satisfies Record<string, readonly InteractionType[]>;
export function supportsObjective(
  objective: keyof typeof objectives,
  type: InteractionType,
) {
  return (objectives[objective] as readonly InteractionType[]).includes(type);
}

/** Metadata-only audit: legacy broad evidence is retained until an editor assigns a target. */
export function conceptTargetWarnings(
  activity: LessonInteraction,
  knownConceptIds: ReadonlySet<string>,
) {
  const warnings: string[] = [];
  if (!activity.primaryConceptId && activity.conceptIds.length > 1)
    warnings.push(`Broad legacy target mapping: ${activity.id}`);
  for (const id of [
    activity.primaryConceptId,
    ...(activity.supportingConceptIds ?? []),
  ].filter((id): id is string => !!id)) {
    if (!knownConceptIds.has(id))
      warnings.push(`Unknown concept target: ${id}`);
  }
  if (
    activity.primaryConceptId &&
    activity.supportingConceptIds?.includes(activity.primaryConceptId)
  )
    warnings.push(`Primary target repeated as supporting: ${activity.id}`);
  return warnings;
}
