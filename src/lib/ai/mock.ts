import type { AIProvider, ResearchAnswer } from "./types";
export class MockAIProvider implements AIProvider {
  async answer(): Promise<ResearchAnswer> {
    return {
      text: "Sourced answers will be available in the research phase. No answer has been generated.",
      sources: [],
      disagreements: [],
      evidenceNote: "Mock provider. No verified evidence was retrieved.",
      usage: {
        model: "mock",
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        latencyMs: 0,
      },
    };
  }
  async structured<T>(
    _prompt: string,
    _validate: (value: unknown) => T,
  ): Promise<T> {
    throw new Error(
      "Structured generation is unavailable in the mock provider.",
    );
  }
  async embed(_text: string): Promise<number[]> {
    throw new Error("Embeddings are not configured.");
  }
  async moderate(_text: string) {
    return {
      status: "review_required" as const,
      reasons: [
        "Automated moderation is not configured; a human review is required.",
      ],
    };
  }
  async summarise(_text: string): Promise<string> {
    throw new Error("Summarisation is not configured.");
  }
  async generateQuiz() {
    return [];
  }
}
