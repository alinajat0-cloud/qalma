import { z } from "zod";
export const savedAnswerSchema = z.object({
  question: z.string().max(1000),
  claims: z.array(z.string().max(20000)).max(20),
  sources: z
    .array(
      z.object({
        title: z.string(),
        url: z
          .string()
          .url()
          .refine((s) => s.startsWith("https://")),
      }),
    )
    .max(30),
  savedAt: z.string(),
});
export function savedAnswers(state: Record<string, string>) {
  return Object.entries(state)
    .filter(([key, value]) => key.startsWith("answer:") && value)
    .flatMap(([key, value]) => {
      try {
        const parsed = savedAnswerSchema.safeParse(JSON.parse(value));
        return parsed.success ? [{ key, ...parsed.data }] : [];
      } catch {
        return [];
      }
    });
}
