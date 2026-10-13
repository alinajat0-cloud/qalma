import { z } from "zod";
export const claimSchema = z
  .object({
    text: z.string().min(1).max(1800),
    evidenceIds: z.array(z.string().max(150)).min(1).max(8),
  })
  .strict();
export const answerSchema = z
  .object({
    claims: z.array(claimSchema).min(1).max(8),
    disagreements: z.array(claimSchema).max(5),
    uncertainties: z.array(z.string().max(500)).max(6),
  })
  .strict();
export const researchSchema = z
  .object({
    overview: z.array(claimSchema).min(1).max(3),
    historicalFacts: z.array(claimSchema).max(8),
    importantScholars: z.array(claimSchema).max(6),
    chronology: z
      .array(
        z.object({ period: z.string().max(100), claim: claimSchema }).strict(),
      )
      .max(8),
    disagreements: z.array(claimSchema).max(5),
    furtherResearch: z.array(z.string().max(500)).max(5),
  })
  .strict();
export const tutorInputSchema = z
  .object({
    passage: z.string().min(20).max(10000),
    question: z.string().min(3).max(1000),
    answer: z.string().max(2400),
    sourceContext: z.string().min(1).max(4000),
    expectedConcepts: z
      .array(
        z
          .object({
            id: z.string().min(1).max(80),
            statement: z.string().min(1).max(600),
            explanation: z.string().min(1).max(1000),
          })
          .strict(),
      )
      .min(1)
      .max(5),
  })
  .strict()
  .refine(
    (v) =>
      new Set(v.expectedConcepts.map((c) => c.id)).size ===
      v.expectedConcepts.length,
    "Concept IDs must be unique",
  );
export const tutorEvaluationSchema = z
  .object({
    evaluations: z
      .array(
        z
          .object({
            conceptId: z.string(),
            status: z.enum([
              "understood",
              "missed",
              "misconception",
              "uncertain",
            ]),
            explanation: z.string().min(1).max(800),
            answerQuote: z.string().max(500),
          })
          .strict(),
      )
      .min(1)
      .max(5),
  })
  .strict();
