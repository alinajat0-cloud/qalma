import { it, expect, vi, describe } from "vitest";
vi.mock("server-only", () => ({}));
import { OpenAIProvider, OpenAIEmbedder } from "../src/lib/ai/openai";
import { AnthropicProvider } from "../src/lib/ai/anthropic";
import { getAgentProvider } from "../src/lib/ai/agent-provider";
import { providerJson } from "../src/lib/ai/http";
import type { Turn } from "../src/lib/ai/agent-types";
const tools = [
  {
    name: "search_sources",
    description: "Search evidence",
    parameters: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
      additionalProperties: false,
    },
  },
];
const turns: Turn[] = [
  { role: "user", text: "What is Hajj?" },
  {
    role: "assistant",
    calls: [
      { id: "call1", name: "search_sources", arguments: { query: "Hajj" } },
    ],
  },
  { role: "tool", id: "call1", output: { evidence: [] } },
];
describe("Provider wire adapters", () => {
  it("OpenAI preserves tool IDs and reasoning continuation, disables storage", async () => {
    let sent: Record<string, unknown> = {};
    const fetcher = vi.fn(async (_url, init) => {
      sent = JSON.parse(init!.body as string);
      return Response.json({
        status: "completed",
        output: [
          { type: "reasoning", id: "rs1", summary: [] },
          {
            type: "function_call",
            call_id: "call2",
            name: "search_sources",
            arguments: '{"query":"Umrah"}',
          },
        ],
        usage: { input_tokens: 20, output_tokens: 10 },
      });
    }) as unknown as typeof fetch;
    const p = new OpenAIProvider("test-key", "configured-model", fetcher);
    const r = await p.complete({ system: "rules", turns, tools });
    expect(r.calls[0].arguments).toEqual({ query: "Umrah" });
    expect(r.continuation?.[0]).toEqual({
      type: "reasoning",
      id: "rs1",
      summary: [],
    });
    expect(sent.store).toBe(false);
    expect(sent.max_output_tokens).toBe(2200);
    expect(JSON.stringify(sent.input)).toContain('"call_id":"call1"');
    await p.complete({
      system: "rules",
      turns: [
        ...turns,
        { role: "assistant", calls: r.calls, continuation: r.continuation },
        { role: "tool", id: "call2", output: [] },
      ],
      tools,
    });
    expect(JSON.stringify(sent.input)).toContain('"id":"rs1"');
  });
  it("Anthropic translates tool definitions and tool_result blocks", async () => {
    let sent: Record<string, unknown> = {};
    const fetcher = vi.fn(async (_url, init) => {
      sent = JSON.parse(init!.body as string);
      return Response.json({
        stop_reason: "tool_use",
        content: [
          {
            type: "tool_use",
            id: "call2",
            name: "search_sources",
            input: { query: "Umrah" },
          },
        ],
        usage: { input_tokens: 20, output_tokens: 10 },
      });
    }) as unknown as typeof fetch;
    const r = await new AnthropicProvider(
      "test-key",
      "configured-model",
      fetcher,
    ).complete({ system: "rules", turns, tools });
    expect(r.calls[0].name).toBe("search_sources");
    expect(JSON.stringify(sent.messages)).toContain('"tool_use_id":"call1"');
    expect(JSON.stringify(sent.tools)).toContain("input_schema");
    expect(sent.max_tokens).toBe(2200);
  });
  it("fails closed on missing keys, unknown providers and truncated output", async () => {
    expect(() => getAgentProvider({ AI_PROVIDER: "openai" })).toThrow(
      "configuration",
    );
    expect(() => getAgentProvider({ AI_PROVIDER: "unknown" })).toThrow(
      "configuration",
    );
    expect(getAgentProvider({}).name).toBe("mock");
    const fetcher = vi.fn(async () =>
      Response.json({
        status: "incomplete",
        output: [],
        usage: { input_tokens: 1, output_tokens: 1 },
      }),
    ) as unknown as typeof fetch;
    await expect(
      new OpenAIProvider("test", "model", fetcher).complete({
        system: "rules",
        turns,
        tools,
      }),
    ).rejects.toThrow("invalid_response");
  });
  it("does not echo upstream secrets in errors", async () => {
    const fetcher = vi.fn(
      async () => new Response("private upstream credential", { status: 401 }),
    ) as unknown as typeof fetch;
    await expect(
      providerJson("https://api.openai.com/v1/responses", {}, {}, fetcher),
    ).rejects.toThrow("AI provider unavailable");
  });
  it("reorders real embedding API responses by index", async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        data: [
          { index: 1, embedding: [0, 1] },
          { index: 0, embedding: [1, 0] },
        ],
      }),
    ) as unknown as typeof fetch;
    expect(
      await new OpenAIEmbedder("test", "model", fetcher).embed(["a", "b"]),
    ).toEqual([
      [1, 0],
      [0, 1],
    ]);
  });
});
