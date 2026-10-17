import { z } from "zod";
const text = z.string().min(1).max(1400);
const base = { id: z.string().min(1) };
export const lessonBlockSchema = z.discriminatedUnion("type", [
  z.object({
    ...base,
    type: z.literal("openingQuestion"),
    title: text,
    body: text,
  }),
  z.object({
    ...base,
    type: z.literal("explanation"),
    title: text,
    body: text,
  }),
  z.object({ ...base, type: z.literal("keyTerm"), conceptId: text }),
  z.object({
    ...base,
    type: z.literal("sourceContext"),
    title: text,
    body: text,
    sourceIds: z.array(text).min(1),
  }),
  z.object({
    ...base,
    type: z.literal("timeline"),
    title: text,
    items: z.array(z.object({ label: text, detail: text })).min(2),
    qualification: text,
  }),
  z.object({
    ...base,
    type: z.literal("comparison"),
    title: text,
    items: z.array(z.object({ label: text, detail: text })).min(2),
  }),
  z.object({
    ...base,
    type: z.literal("relationship"),
    title: text,
    nodes: z.array(text).min(2),
    body: text,
  }),
  z.object({
    ...base,
    type: z.literal("image"),
    title: text,
    caption: text,
    assetKey: z.string().nullable(),
    credit: text,
  }),
  z.object({
    ...base,
    type: z.literal("multipleChoice"),
    title: text,
    options: z.array(text).min(2),
    correct: z.number().int().nonnegative(),
    explanation: text,
  }),
  z.object({
    ...base,
    type: z.literal("trueFalse"),
    title: text,
    correct: z.boolean(),
    explanation: text,
  }),
  z.object({
    ...base,
    type: z.literal("shortRecall"),
    title: text,
    reference: text,
  }),
  z.object({ ...base, type: z.literal("reflection"), title: text, body: text }),
  z.object({
    ...base,
    type: z.literal("application"),
    title: text,
    body: text,
  }),
  z.object({
    ...base,
    type: z.literal("summary"),
    title: text,
    ideas: z.array(text).min(1),
  }),
]);
export type LessonBlock = z.infer<typeof lessonBlockSchema>;
export type TutorAction =
  | "explainDifferently"
  | "giveExample"
  | "compareViews"
  | "evaluateRecall"
  | "askFollowUp"
  | "identifyMisconception";
export interface LessonTutorRequest {
  action: TutorAction;
  lessonId: string;
  blockId: string;
  sourceIds: string[];
  learnerText?: string;
}
export interface LessonTutor {
  respond(
    request: LessonTutorRequest,
  ): Promise<{ text: string; sourceIds: string[]; needsScholar: boolean }>;
}
// A contract only: no provider, SDK or model call is connected.
