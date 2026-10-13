import { z } from "zod";
import type { AgentProvider, ToolDefinition, Turn } from "../ai/agent-types";
import { AGENT_POLICY } from "./policy";
export type AgentTool = {
  definition: ToolDefinition;
  execute: (args: unknown) => Promise<unknown>;
};
export async function runStructured<T>(
  provider: AgentProvider,
  task: string,
  data: unknown,
  schema: z.ZodType<T>,
  tools: AgentTool[] = [],
  deadline?: AbortSignal,
): Promise<{ value: T; trace: string[] }> {
  const finish: ToolDefinition = {
    name: "submit_result",
    description:
      "Return the final grounded result. All factual claims require evidence IDs.",
    parameters: z.toJSONSchema(schema) as Record<string, unknown>,
  };
  const turns: Turn[] = [
    { role: "user", text: JSON.stringify({ task, data }) },
  ];
  const trace: string[] = [];
  let spent = 0;
  const seen = new Set<string>();
  const signal = deadline ?? AbortSignal.timeout(50000);
  for (let step = 0; step < 4; step++) {
    signal.throwIfAborted();
    if (JSON.stringify(turns).length > 100000)
      throw new Error("Agent context limit");
    const reply = await provider.complete({
      system: AGENT_POLICY,
      turns,
      tools: [...tools.map((t) => t.definition), finish],
      signal,
    });
    if (
      ![reply.usage.inputTokens, reply.usage.outputTokens].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      )
    )
      throw new Error("Invalid usage");
    spent += reply.usage.inputTokens + reply.usage.outputTokens;
    if (
      !Number.isFinite(spent) ||
      spent > 30000 ||
      !reply.calls.length ||
      reply.calls.length > 3
    )
      throw new Error("Agent budget or response limit");
    turns.push({
      role: "assistant",
      calls: reply.calls,
      continuation: reply.continuation,
    });
    for (const call of reply.calls) {
      if (seen.has(call.id)) throw new Error("Repeated tool call ID");
      seen.add(call.id);
      trace.push(call.name);
      if (call.name === "submit_result") {
        if (reply.calls.length !== 1)
          throw new Error("Final result must be the only call");
        return { value: schema.parse(call.arguments), trace };
      }
      const tool = tools.find((t) => t.definition.name === call.name);
      if (!tool) throw new Error("Unknown or forbidden tool");
      const output = await tool.execute(call.arguments);
      turns.push({ role: "tool", id: call.id, output });
    }
  }
  throw new Error("Agent step limit reached");
}
