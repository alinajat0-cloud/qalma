import { z } from "zod";
export const guideActionSchema = z.enum([
  "simplify",
  "example",
  "importance",
  "deeper",
  "check_understanding",
  "misconception",
  "source_context",
  "compare_perspectives",
]);
export type GuideAction = z.infer<typeof guideActionSchema>;
export const guideLabels: Record<GuideAction, string> = {
  simplify: "Explain differently",
  example: "Give me an example",
  importance: "Why does this matter?",
  deeper: "Go deeper",
  check_understanding: "Check my explanation",
  misconception: "What might I be misunderstanding?",
  source_context: "Show source/context",
  compare_perspectives: "Compare perspectives",
};
export const guideContextSchema = z
  .object({
    lessonId: z.string().min(1).max(100),
    contentVersion: z.string().min(1).max(100),
    conceptId: z.string().min(1).max(100),
    blockId: z.string().max(100).optional(),
    activityId: z.string().max(100).optional(),
    depth: z.enum(["foundation", "comfortable", "deeper"]),
    entryPoint: z.enum([
      "lesson",
      "interaction",
      "review",
      "source",
      "misconception",
    ]),
    retrieval: z.enum([
      "not_active",
      "before_attempt",
      "after_attempt",
      "exited",
    ]),
    hintLevel: z.number().int().min(0).max(2).default(0),
  })
  .strict();
export type GuideContext = z.infer<typeof guideContextSchema>;
export const guideRequestSchema = z
  .object({
    context: guideContextSchema,
    action: guideActionSchema,
    learnerText: z.string().trim().max(1200).default(""),
    responseDepth: z.enum(["foundation", "comfortable", "deeper"]).optional(),
  })
  .strict();
export type GuideRequest = z.input<typeof guideRequestSchema>;
export const guideResponseSchema = z
  .object({
    text: z.string().max(6500),
    status: z.enum([
      "available_transform_only",
      "available_with_knowledge",
      "blocked_personal_ruling",
      "blocked_unverified_content",
      "outside_scope",
      "stale_context",
      "provider_unavailable",
      "hint",
    ]),
    scope: z.enum(["transform_only", "permitted_knowledge"]),
    lessonId: z.string(),
    contentVersion: z.string(),
    activityId: z.string().optional(),
    usedClaimIds: z.array(z.string()).max(20),
    usedSourceIds: z.array(z.string()).max(20),
    perspectiveIds: z.array(z.string()).max(20),
    disagreementIds: z.array(z.string()).max(20),
    limitations: z.array(z.string()).max(5),
    followUps: z.array(guideActionSchema).max(4),
    provider: z.enum(["authored-local", "constrained-provider"]),
    visualKey: z.enum([
      "tutor-core",
      "tutor-explaining",
      "tutor-thinking",
      "tutor-source-context",
    ]),
    feedback: z
      .object({
        understood: z.string(),
        refining: z.string(),
        clearerVersion: z.string(),
      })
      .optional(),
  })
  .strict();
export type GuideResponse = z.infer<typeof guideResponseSchema>;
/** Model output is selection, never untrusted prose. Rendering owns all factual wording. */
export const guideGenerationSchema = z
  .object({ unitIds: z.array(z.string()).min(1).max(6) })
  .strict();
export type GuideUnit = {
  id: string;
  text: string;
  claimIds: string[];
  sourceIds: string[];
  perspectiveIds: string[];
  disagreementIds: string[];
};
export interface GuideModelProvider {
  generate(
    request: {
      version: "tutor-explain-v1";
      action: GuideAction;
      depth: GuideContext["depth"];
      units: GuideUnit[];
    },
    signal: AbortSignal,
  ): Promise<unknown>;
}
