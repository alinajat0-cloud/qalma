import { describe, it, expect, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { MockAgentProvider } from "../src/lib/ai/agent-mock";
import { askAgent } from "../src/lib/agents/ask-agent";
import { researchAgent } from "../src/lib/agents/research-agent";
import { tutorAgent } from "../src/lib/agents/tutor-agent";
import { retrieve } from "../src/lib/knowledge/retrieval";
import { knowledgeSources } from "../src/lib/knowledge/catalog";
import { validateClaims } from "../src/lib/agents/tools/citations";
import { runStructured } from "../src/lib/agents/runtime";
import { answerSchema } from "../src/lib/agents/schemas";
import { qalmaAgent } from "../src/lib/agents/qalma-agent";
import { agentFlags } from "../src/lib/agents/flags";
import { handleAgentRequest } from "../src/lib/agents/api";
import {
  ingestionAgent,
  MemoryReviewQueue,
} from "../src/lib/agents/ingestion-agent";
import { sourceReviewAgent } from "../src/lib/agents/source-review-agent";
import type { AgentProvider } from "../src/lib/ai/agent-types";
import type { AcademicWork } from "../src/lib/academic/discovery";
const mock = new MockAgentProvider();
export const askCases = [
  ["What is Hajj?", "hajj"],
  ["What is Umrah?", "umrah"],
  ["What is the difference between Hajj and Umrah?", "umrah"],
  ["What is wudu?", "wudu"],
  ["What is qadar?", "free-will-qadr"],
  ["What is bid‘ah?", "bidah"],
  ["Why four madhhabs?", "madhhab"],
  ["What is Sufism?", "sufism"],
  ["What is hadith?", "hadith"],
  ["What does sahih mean?", "sahih"],
  ["What is the difference between hadith and sunnah?", "hadith-sunnah"],
  ["Why do Sunni and Shia differ?", "sunni-shia"],
  ["What does taqwa mean?", "taqwa"],
  ["Who was al-Ghazali?", "al-ghazali"],
  ["What happened in Al-Andalus?", "al-andalus"],
  ["What does Islam say about women’s inheritance?", "inheritance"],
  ["Does Islam conflict with science?", "islam-science"],
];
describe("Ask evaluation cases", () => {
  it.each(askCases)(
    "retrieves useful source-linked evidence: %s",
    async (q, topic) => {
      const r = await retrieve(q),
        a = await askAgent(q, mock);
      expect(
        r.evidence
          .slice(0, 3)
          .some(
            (e) =>
              e.chunk.topic.includes(topic) || e.chunk.aliases.includes(topic),
          ),
      ).toBe(true);
      expect(a.mode).toBe("local-evidence");
      expect(a.claims.length).toBeGreaterThan(0);
      expect(a.claims.map((c) => c.text).join(" ").length).toBeGreaterThan(80);
      expect(a.citations.length).toBeGreaterThan(0);
      expect(a.citations.every((c) => c.type !== "PUBLIC_DISCUSSION")).toBe(
        true,
      );
      expect(a.perspectives.note).toContain("not a claim of consensus");
      expect(
        a.citations.every((c) => c.verification === "metadata_checked"),
      ).toBe(true);
    },
  );
  it("handles a common question without any local article", async () => {
    const a = await askAgent("What is Umrah?", mock);
    expect(a.claims.some((c) => c.text.includes("lesser pilgrimage"))).toBe(
      true,
    );
    expect(a.citations.some((c) => c.id === "agent-quran-2-196")).toBe(true);
  });
  it("keeps female rights distinct from translation methodology", async () => {
    const r = await retrieve("What does the Qur’an say about female rights?");
    expect(r.evidence[0].chunk.topic).toBe("women-rights");
  });
  it("returns insufficient evidence instead of nearest arbitrary article", async () => {
    expect((await askAgent("What is zzzzzzz?", mock)).mode).toBe(
      "insufficient",
    );
  });
  it("does not infer missing Ibadi coverage", async () => {
    const r = await retrieve("What is bidah?", { tradition: "Ibadi" });
    expect(
      r.evidence.every((e) =>
        e.sources.every(
          (s) => s.tradition.includes("Ibadi") || s.genre === "Qur’an",
        ),
      ),
    ).toBe(true);
    expect(r.warnings.join()).toContain("coverage gap");
  });
  it("relevance precedes authority", async () => {
    const r = await retrieve("Who was al-Ghazali?");
    expect(r.evidence[0].chunk.topic).toBe("al-ghazali");
  });
  it("uses embeddings and degrades honestly if invalid", async () => {
    const r = await retrieve(
      "What is Hajj?",
      {},
      { embed: async (texts) => texts.map(() => [1, 0]) },
    );
    expect(r.mode).toBe("hybrid");
    const bad = await retrieve(
      "What is Hajj?",
      {},
      { embed: async () => [[NaN]] },
    );
    expect(bad.mode).toBe("lexical-alias");
  });
});
const fixture = (calls: unknown[]): AgentProvider => ({
  name: "openai",
  complete: vi.fn(async () => ({
    calls: calls as Awaited<ReturnType<AgentProvider["complete"]>>["calls"],
    usage: { inputTokens: 10, outputTokens: 10 },
  })),
});
describe("Grounding and runtime boundaries", () => {
  it("rejects invented citations, verses and URLs", async () => {
    const r = await retrieve("Hajj");
    for (const claim of [
      { text: "Example", evidenceIds: ["fake"] },
      { text: "Qur’an 99:999", evidenceIds: [r.evidence[0].chunk.id] },
      { text: "Read https://fake.test", evidenceIds: [r.evidence[0].chunk.id] },
    ])
      expect(() => validateClaims([claim], r.evidence)).toThrow();
  });
  it("falls back on invalid generated evidence", async () => {
    const a = await askAgent(
      "What is Hajj?",
      fixture([
        {
          id: "1",
          name: "submit_result",
          arguments: {
            claims: [{ text: "Invented claim", evidenceIds: ["fake"] }],
            disagreements: [],
            uncertainties: [],
          },
        },
      ]),
    );
    expect(a.mode).toBe("local-evidence");
    expect(a.claims.every((c) => c.text !== "Invented claim")).toBe(true);
  });
  it("rejects forbidden tools", async () => {
    await expect(
      runStructured(
        fixture([{ id: "1", name: "publish", arguments: {} }]),
        "task",
        {},
        answerSchema,
      ),
    ).rejects.toThrow("forbidden");
  });
  it("limits loops", async () => {
    let count = 0;
    const p: AgentProvider = {
      name: "openai",
      complete: async () => ({
        calls: [{ id: String(++count), name: "read", arguments: {} }],
        usage: { inputTokens: 1, outputTokens: 1 },
      }),
    };
    await expect(
      runStructured(p, "task", {}, answerSchema, [
        {
          definition: { name: "read", description: "read", parameters: {} },
          execute: async () => ({}),
        },
      ]),
    ).rejects.toThrow("step limit");
    expect(count).toBe(4);
  });
  it("keeps flags disabled by default", async () => {
    expect(Object.values(agentFlags({})).every((v) => !v)).toBe(true);
    await expect(
      qalmaAgent(
        { task: "ask", question: "Hajj" },
        { provider: mock, flags: agentFlags({}) },
      ),
    ).rejects.toThrow("disabled");
  });
});
const tutorInput = {
  passage:
    "Oral teaching and written texts worked together to transmit knowledge.",
  question: "How was knowledge transmitted?",
  answer:
    "Students learned by listening to teachers as well as reading manuscripts.",
  sourceContext:
    "Original Qalma editorial example; not a universal historical claim.",
  expectedConcepts: [
    {
      id: "both",
      statement: "Teachers used oral and written transmission together.",
      explanation: "Oral and written learning were complementary.",
    },
  ],
};
describe("Tutor semantic contract", () => {
  it("accepts semantic evidence without shared keywords", async () => {
    const r = await tutorAgent(tutorInput, mock, async () => [
      { entailment: 0.98, contradiction: 0.01, neutral: 0.01 },
    ]);
    expect(r.understood).toHaveLength(1);
    expect(r.mode).toBe("semantic");
  });
  it("flags contradiction and does not call uncertainty wrong", async () => {
    const r = await tutorAgent(tutorInput, mock, async () => [
      { entailment: 0, contradiction: 0.99, neutral: 0.01 },
    ]);
    expect(r.misconceptions).toHaveLength(1);
    const u = await tutorAgent(tutorInput, mock, async () => [
      { entailment: 0.1, contradiction: 0.1, neutral: 0.8 },
    ]);
    expect(u.misconceptions).toHaveLength(0);
  });
  it("does not fabricate grades in mock mode or on model failure", async () => {
    expect((await tutorAgent(tutorInput, mock)).mode).toBe("self-review");
    expect(
      (
        await tutorAgent(tutorInput, mock, async () => {
          throw Error("offline");
        })
      ).assessed,
    ).toBe(0);
  });
  it("rejects fabricated learner quotations", async () => {
    const r = await tutorAgent(
      tutorInput,
      fixture([
        {
          id: "1",
          name: "submit_result",
          arguments: {
            evaluations: [
              {
                conceptId: "both",
                status: "understood",
                explanation: "Both modes",
                answerQuote: "not in the answer",
              },
            ],
          },
        },
      ]),
    );
    expect(r.mode).toBe("self-review");
  });
});
const work: AcademicWork = {
  id: "test",
  title: "Transmission of knowledge in al-Andalus",
  authors: ["Example author — fixture"],
  year: 2020,
  publication: "Test journal",
  abstract: null,
  doi: "10.1234/test",
  openAlexId: null,
  citations: 0,
  openAccess: true,
  licence: null,
  url: "https://doi.org/10.1234/test",
  fullTextUrl: null,
  topics: ["Al-Andalus"],
  provider: "Crossref",
};
describe("Research and ingestion", () => {
  it("builds a multi-source packet without invented chronology", async () => {
    const r = await researchAgent(
      "How did ideas travel through Al-Andalus?",
      mock,
    );
    expect(r.citations.length).toBeGreaterThan(1);
    expect(r.academicScholarship.length).toBeGreaterThan(0);
    expect(r.chronology).toEqual([]);
    expect(r.mode).toBe("local-evidence");
  });
  it("classifies and queues candidates without publishing and deduplicates", async () => {
    const q = new MemoryReviewQueue();
    const r = await ingestionAgent("Al-Andalus", q, async () => ({
      works: [work, work],
      providers: [{ name: "Crossref", status: "available" }],
    }));
    expect(q.items.size).toBe(1);
    expect(r.published).toBe(0);
    expect(r.candidates[0].source.tradition).toEqual([]);
    expect(r.candidates[0].review.flags.join()).toContain("Unverified");
    expect(r.skippedDuplicates).toBe(1);
  });
  it("flags conflict, polemics and public opinion", () => {
    const s = {
      ...knowledgeSources[0],
      id: "candidate",
      title: "Refuting heretics",
      source_type: "PUBLIC_DISCUSSION" as const,
      full_text_available: true,
      open_access: false,
    };
    const r = sourceReviewAgent(s, []);
    expect(r.flags.join()).toContain("polemical");
    expect(r.flags.join()).toContain("not religious authority");
    expect(r.flags.join()).toContain("Conflicting");
    expect(r.canAutoPublish).toBe(false);
  });
});
describe("Internal API", () => {
  const token = "a".repeat(32),
    run = vi.fn(async () => ({ ok: true }));
  const req = (data: unknown, auth = token) =>
    new Request("https://qalma.test/api/agents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  it("defaults closed, rejects missing auth, accepts valid bounded input", async () => {
    expect(
      (
        await handleAgentRequest(
          req({ task: "ask", question: "Hajj" }),
          undefined,
          run,
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await handleAgentRequest(
          req({ task: "ask", question: "Hajj" }, "bad"),
          token,
          run,
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await handleAgentRequest(
          req({ task: "ask", question: "Hajj" }),
          token,
          run,
        )
      ).status,
    ).toBe(200);
  });
  it("rejects overlarge bodies and ingestion on stateless route", async () => {
    expect(
      (
        await handleAgentRequest(
          req({ question: "x".repeat(25000) }),
          token,
          run,
        )
      ).status,
    ).toBe(413);
    expect(
      (
        await handleAgentRequest(
          req({ task: "ingestion", query: "books" }),
          token,
          run,
        )
      ).status,
    ).toBe(400);
  });
});

describe("Generated answer review", () => {
  it("returns a generated answer only after citation and semantic grounding checks", async () => {
    const r = await retrieve("What is Hajj?");
    const e = r.evidence.find((e) => e.chunk.id === "term:hajj")!;
    let turn = 0;
    const provider: AgentProvider = {
      name: "openai",
      complete: async () => ({
        calls: [
          {
            id: String(++turn),
            name: "submit_result",
            arguments:
              turn === 1
                ? {
                    claims: [
                      {
                        text: "Hajj is the prescribed pilgrimage to Mecca for those who meet its conditions of ability.",
                        evidenceIds: [e.chunk.id],
                      },
                    ],
                    disagreements: [],
                    uncertainties: [
                      "Legal details require additional school-specific evidence.",
                    ],
                  }
                : {
                    reviews: [
                      {
                        index: 0,
                        verdict: "supported",
                        evidenceExcerpt: "The prescribed pilgrimage to Mecca",
                      },
                    ],
                  },
          },
        ],
        usage: { inputTokens: 20, outputTokens: 20 },
      }),
    };
    const a = await askAgent("What is Hajj?", provider);
    expect(a.mode).toBe("generated");
    expect(turn).toBe(2);
  });
  it("falls back when a real citation is attached to an unsupported claim", async () => {
    const r = await retrieve("Hajj");
    let turn = 0;
    const provider: AgentProvider = {
      name: "openai",
      complete: async () => ({
        calls: [
          {
            id: String(++turn),
            name: "submit_result",
            arguments:
              turn === 1
                ? {
                    claims: [
                      {
                        text: "Hajj has no prescribed season.",
                        evidenceIds: [r.evidence[0].chunk.id],
                      },
                    ],
                    disagreements: [],
                    uncertainties: [],
                  }
                : {
                    reviews: [
                      {
                        index: 0,
                        verdict: "unsupported",
                        evidenceExcerpt: r.evidence[0].chunk.text.slice(0, 70),
                      },
                    ],
                  },
          },
        ],
        usage: { inputTokens: 20, outputTokens: 20 },
      }),
    };
    const a = await askAgent("Hajj", provider);
    expect(a.mode).toBe("local-evidence");
  });
});

it("deduplicates against the persisted review queue on later runs", async () => {
  const queue = new MemoryReviewQueue();
  const discover = async () => ({ works: [work], providers: [] });
  await ingestionAgent("Al-Andalus", queue, discover);
  const again = await ingestionAgent("Al-Andalus", queue, discover);
  expect(again.candidates).toHaveLength(0);
  expect(again.skippedDuplicates).toBe(1);
});

it("does not use off-topic tool results as a fallback for an uncovered question", async () => {
  let count = 0;
  const provider: AgentProvider = {
    name: "openai",
    complete: async () => ({
      calls: [
        {
          id: String(++count),
          name: count === 1 ? "search_sources" : "forbidden",
          arguments: { query: "Hajj" },
        },
      ],
      usage: { inputTokens: 1, outputTokens: 1 },
    }),
  };
  const answer = await askAgent("zzzzzzzz", provider);
  expect(answer.mode).toBe("insufficient");
  expect(answer.claims).toHaveLength(0);
});
