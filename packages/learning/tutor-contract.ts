import { z } from "zod";
export const lessonTutorRequestSchema = z
  .object({
    action: z.enum([
      "evaluateRecall",
      "explainDifferently",
      "giveExample",
      "identifyMisconception",
    ]),
    lessonId: z.string().max(100),
    blockId: z.string().max(100),
    sourceIds: z.array(z.string().max(100)).max(20),
    learnerText: z.string().trim().max(1200).default(""),
    contentDepth: z
      .enum(["foundation", "comfortable", "deeper"])
      .default("foundation"),
    newToTerminology: z.boolean().default(true),
  })
  .strict();
export const lessonTutorResponseSchema = z
  .object({
    mode: z.enum(["semantic", "authored", "self-review"]),
    text: z.string().max(5000),
    understood: z.array(z.string().max(1200)).max(5),
    toAdd: z.array(z.string().max(1200)).max(5),
    corrections: z.array(z.string().max(1200)).max(5),
    strongerAnswer: z.string().max(5000),
    sourceIds: z.array(z.string()).max(20),
    needsScholar: z.boolean(),
  })
  .strict();
export type ContextualTutorRequest = z.input<typeof lessonTutorRequestSchema>;
export type ContextualTutorResponse = z.infer<typeof lessonTutorResponseSchema>;
