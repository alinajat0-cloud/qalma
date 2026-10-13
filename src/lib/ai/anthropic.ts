import "server-only";
import { z } from "zod";
import type { AgentProvider } from "./agent-types";
import { providerJson, ProviderError } from "./http";
export class AnthropicProvider implements AgentProvider {
  readonly name = "anthropic" as const;
  constructor(
    private key: string,
    private model: string,
    private fetcher: typeof fetch = fetch,
  ) {
    if (!key || !model) throw new ProviderError("configuration");
  }
  async complete(input: Parameters<AgentProvider["complete"]>[0]) {
    const messages: { role: string; content: unknown }[] = [];
    for (const t of input.turns) {
      if (t.role === "user") messages.push({ role: "user", content: t.text });
      else if (t.role === "assistant")
        messages.push({
          role: "assistant",
          content:
            t.continuation ??
            t.calls.map((c) => ({
              type: "tool_use",
              id: c.id,
              name: c.name,
              input: c.arguments,
            })),
        });
      else {
        const block = {
          type: "tool_result",
          tool_use_id: t.id,
          content: JSON.stringify(t.output),
        };
        const last = messages.at(-1);
        if (last?.role === "user" && Array.isArray(last.content))
          last.content.push(block);
        else messages.push({ role: "user", content: [block] });
      }
    }
    const raw = z
      .object({
        stop_reason: z.string(),
        content: z.array(z.record(z.string(), z.unknown())),
        usage: z.object({
          input_tokens: z.number(),
          output_tokens: z.number(),
        }),
      })
      .parse(
        await providerJson(
          "https://api.anthropic.com/v1/messages",
          { "x-api-key": this.key, "anthropic-version": "2023-06-01" },
          {
            model: this.model,
            system: input.system,
            messages,
            tools: input.tools.map((t) => ({
              name: t.name,
              description: t.description,
              input_schema: t.parameters,
            })),
            tool_choice: { type: "any", disable_parallel_tool_use: true },
            max_tokens: 2200,
          },
          this.fetcher,
          input.signal,
        ),
      );
    if (raw.stop_reason !== "tool_use")
      throw new ProviderError("invalid_response");
    return {
      calls: raw.content
        .filter((c) => c.type === "tool_use")
        .map((c) => {
          const v = z
            .object({ id: z.string(), name: z.string(), input: z.unknown() })
            .parse(c);
          return { id: v.id, name: v.name, arguments: v.input };
        }),
      continuation: raw.content,
      usage: {
        inputTokens: raw.usage.input_tokens,
        outputTokens: raw.usage.output_tokens,
      },
    };
  }
}
