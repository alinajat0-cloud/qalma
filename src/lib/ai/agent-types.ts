export type ToolDefinition = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
};
export type ToolCall = { id: string; name: string; arguments: unknown };
export type Turn =
  | { role: "user"; text: string }
  | { role: "assistant"; calls: ToolCall[]; continuation?: unknown[] }
  | { role: "tool"; id: string; output: unknown };
export type ProviderReply = {
  calls: ToolCall[];
  continuation?: unknown[];
  usage: { inputTokens: number; outputTokens: number };
};
export interface AgentProvider {
  readonly name: "openai" | "anthropic" | "mock";
  complete(input: {
    system: string;
    turns: Turn[];
    tools: ToolDefinition[];
    signal?: AbortSignal;
  }): Promise<ProviderReply>;
}
