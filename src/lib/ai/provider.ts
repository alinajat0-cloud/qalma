import "server-only";
import { MockAIProvider } from "./mock";
import type { AIProvider } from "./types";
// Live adapters must enforce the evidence contract before they can be selected.
export function getAIProvider(): AIProvider {
  return new MockAIProvider();
}
