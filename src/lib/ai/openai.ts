import "server-only";
import { z } from "zod";
import type { AgentProvider } from "./agent-types";
import { providerJson, ProviderError } from "./http";
import type { Embedder } from "../knowledge/embeddings";
const responseSchema = z.object({
  status: z.string(),
  output: z.array(z.record(z.string(), z.unknown())),
  usage: z.object({ input_tokens: z.number(), output_tokens: z.number() }),
});
export class OpenAIProvider implements AgentProvider {
  readonly name = "openai" as const;
  constructor(
    private key: string,
    private model: string,
    private fetcher: typeof fetch = fetch,
  ) {
    if (!key || !model) throw new ProviderError("configuration");
  }
  async complete(input: Parameters<AgentProvider["complete"]>[0]) {
    const messages = input.turns.flatMap((t) =>
      t.role === "user"
        ? [{ role: "user", content: t.text }]
        : t.role === "assistant"
          ? (t.continuation ??
            t.calls.map((c) => ({
              type: "function_call",
              call_id: c.id,
              name: c.name,
              arguments: JSON.stringify(c.arguments),
            })))
          : [
              {
                type: "function_call_output",
                call_id: t.id,
                output: JSON.stringify(t.output),
              },
            ],
    );
    const raw = responseSchema.parse(
      await providerJson(
        "https://api.openai.com/v1/responses",
        { Authorization: `Bearer ${this.key}` },
        {
          model: this.model,
          instructions: input.system,
          input: messages,
          tools: input.tools.map((t) => ({
            type: "function",
            ...t,
            strict: true,
          })),
          tool_choice: "required",
          parallel_tool_calls: false,
          max_output_tokens: 2200,
          store: false,
        },
        this.fetcher,
        input.signal,
      ),
    );
    if (raw.status !== "completed") throw new ProviderError("invalid_response");
    const calls = raw.output
      .filter((o) => o.type === "function_call")
      .map((o) => {
        const c = z
          .object({
            call_id: z.string(),
            name: z.string(),
            arguments: z.string(),
          })
          .parse(o);
        return {
          id: c.call_id,
          name: c.name,
          arguments: JSON.parse(c.arguments) as unknown,
        };
      });
    return {
      calls,
      continuation: raw.output,
      usage: {
        inputTokens: raw.usage.input_tokens,
        outputTokens: raw.usage.output_tokens,
      },
    };
  }
}
export class OpenAIEmbedder implements Embedder {
  constructor(
    private key: string,
    private model: string,
    private fetcher: typeof fetch = fetch,
  ) {
    if (!key || !model) throw new ProviderError("configuration");
  }
  async embed(texts: string[]) {
    const result: number[][] = [];
    const signal = AbortSignal.timeout(20000);
    for (let i = 0; i < texts.length; i += 32) {
      const batch = texts.slice(i, i + 32);
      const raw = z
        .object({
          data: z.array(
            z.object({
              index: z.number().int(),
              embedding: z.array(z.number()),
            }),
          ),
        })
        .parse(
          await providerJson(
            "https://api.openai.com/v1/embeddings",
            { Authorization: `Bearer ${this.key}` },
            { model: this.model, input: batch },
            this.fetcher,
            signal,
          ),
        );
      if (raw.data.length !== batch.length)
        throw new ProviderError("invalid_response");
      raw.data
        .sort((a, b) => a.index - b.index)
        .forEach((r, j) => {
          if (r.index !== j) throw new ProviderError("invalid_response");
          result.push(r.embedding);
        });
    }
    return result;
  }
}
