import { beforeEach, describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
const f = vi.hoisted(() => ({
  client: vi.fn(),
  provider: vi.fn(),
  agent: vi.fn(),
}));
vi.mock("../src/lib/supabase/server", () => ({ createClient: f.client }));
vi.mock("../src/lib/ai/agent-provider", () => ({
  getAgentProvider: f.provider,
  getEmbedder: () => undefined,
}));
vi.mock("../src/lib/agents/qalma-agent", () => ({ qalmaAgent: f.agent }));
import { productAgent } from "../src/lib/product/agent-service";
import { trustedAnswer } from "../src/lib/product/trusted-answers";
import { knowledgeChunks } from "../src/lib/knowledge/catalog";
beforeEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  f.client.mockResolvedValue(null);
  f.agent.mockResolvedValue({
    agent: "ask",
    mode: "local-evidence",
    question: "Question",
    claims: [],
    disagreements: [],
    uncertainties: [],
    citations: [],
    deeperReadings: [],
    educationalNote: "Evidence",
    trace: ["private internals"],
  });
});
describe("Public agent service", () => {
  it("does not construct a paid provider when rollout is disabled", async () => {
    const r = (await productAgent({
      task: "ask",
      question: "Why learn about sources?",
    })) as { service: { live: boolean }; trace?: unknown };
    expect(f.provider).not.toHaveBeenCalled();
    expect(r.service.live).toBe(false);
    expect(r.trace).toBeUndefined();
  });
  it("does not treat a feature flag alone as release approval", async () => {
    vi.stubEnv("QALMA_ASK_AGENT_ENABLED", "true");
    await productAgent({ task: "ask", question: "A second question" });
    expect(f.provider).not.toHaveBeenCalled();
  });
  it("does not allow an unauthed paid call with release flags enabled", async () => {
    vi.stubEnv("QALMA_ASK_AGENT_ENABLED", "true");
    vi.stubEnv("QALMA_ASK_RELEASE_APPROVED", "true");
    await productAgent({ task: "ask", question: "A third question" });
    expect(f.provider).not.toHaveBeenCalled();
  });
  it("fails closed when the durable quota is unavailable", async () => {
    vi.stubEnv("QALMA_ASK_AGENT_ENABLED", "true");
    vi.stubEnv("QALMA_ASK_RELEASE_APPROVED", "true");
    f.client.mockResolvedValue({
      auth: {
        getUser: async () => ({ data: { user: { id: "private-reader" } } }),
      },
      from: () => {
        throw new Error("cache unavailable");
      },
      rpc: async () => ({
        data: null,
        error: { message: "missing migration" },
      }),
    });
    f.provider.mockReturnValue({ name: "openai", complete: vi.fn() });
    await expect(
      productAgent({ task: "ask", question: "Uncached live question" }),
    ).rejects.toThrow(/Limit/);
    expect(f.agent).not.toHaveBeenCalled();
  });
  it("rejects internal research tasks on the public service", async () => {
    await expect(
      productAgent({ task: "research", question: "Deep research" }),
    ).rejects.toThrow(/Unsupported/);
  });
});
describe("Reviewed answer cache", () => {
  it("resolves source links from catalogue and rejects fabricated evidence", () => {
    const chunk = knowledgeChunks.find((c) => c.topic === "hajj-umrah")!;
    const raw = {
      claims: [
        {
          text: "Hajj and Umrah are distinct pilgrimages.",
          evidenceIds: [chunk.id],
        },
      ],
      disagreements: [],
      uncertainties: [],
    };
    const r = trustedAnswer(raw, "Hajj and Umrah?");
    expect(r.citations.length).toBeGreaterThan(0);
    expect(r.service.live).toBe(false);
    expect(() =>
      trustedAnswer(
        {
          ...raw,
          claims: [
            { text: "Invented claim", evidenceIds: ["not-in-catalogue"] },
          ],
        },
        "Question",
      ),
    ).toThrow();
    expect(() =>
      trustedAnswer(raw, "Question", { school: "Maliki" }),
    ).toThrow();
  });
});
