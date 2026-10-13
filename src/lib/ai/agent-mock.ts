import type { AgentProvider } from "./agent-types";
/** Deliberately does not pretend deterministic fixtures are LLM inference. */
export class MockAgentProvider implements AgentProvider {
  readonly name = "mock" as const;
  async complete(): Promise<never> {
    throw new Error(
      "Mock mode uses source-linked extractive answers and ungraded tutor review.",
    );
  }
}
