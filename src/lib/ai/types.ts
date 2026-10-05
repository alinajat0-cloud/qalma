import type { SourceRecord } from "../catalog";
export type AnswerMode = "quick" | "deep" | "compare" | "primary";
export type ResearchAnswer = {
  text: string;
  sources: SourceRecord[];
  disagreements: string[];
  evidenceNote: string;
  usage: {
    model: string;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    latencyMs: number;
  };
};
export type ModerationResult = {
  status: "approved" | "review_required" | "rejected";
  reasons: string[];
};
export interface AIProvider {
  answer(
    question: string,
    mode: AnswerMode,
    sources: SourceRecord[],
  ): Promise<ResearchAnswer>;
  structured<T>(prompt: string, validate: (value: unknown) => T): Promise<T>;
  embed(text: string): Promise<number[]>;
  moderate(text: string): Promise<ModerationResult>;
  summarise(text: string): Promise<string>;
  generateQuiz(
    sources: SourceRecord[],
  ): Promise<{ prompt: string; sourceId: string }[]>;
}
