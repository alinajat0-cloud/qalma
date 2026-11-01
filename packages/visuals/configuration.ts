import { z } from "zod";
import { interactionSchema } from "../learning/interactions/schema";
/** Optional author-selected presentation. It references existing activity item IDs only. */
export const visualConfigurationSchema = z
  .object({
    interactionId: z.string().min(1),
    renderer: z.enum([
      "timeline",
      "storyStrip",
      "sourceChain",
      "conceptMap",
      "labelledDiagram",
      "process",
      "illustratedChoice",
    ]),
    itemIds: z.array(z.string().min(1)).min(2).max(6),
  })
  .strict();
export function validateVisualConfiguration(raw: unknown, activity: unknown) {
  const config = visualConfigurationSchema.safeParse(raw),
    parsed = interactionSchema.safeParse(activity);
  if (!config.success || !parsed.success) return null;
  const c = config.data,
    a = parsed.data;
  if (c.interactionId !== a.id || new Set(c.itemIds).size !== c.itemIds.length)
    return null;
  const items = "items" in a ? a.items : "options" in a ? a.options : [];
  if (
    c.itemIds.length !== items.length ||
    c.itemIds.some((id) => !items.some((i) => i.id === id))
  )
    return null;
  const compatible =
    c.renderer === "illustratedChoice"
      ? "options" in a
      : ["conceptMap", "labelledDiagram"].includes(c.renderer)
        ? "targets" in a
        : "correctOrder" in a;
  return compatible ? { config: c, activity: a } : null;
}
