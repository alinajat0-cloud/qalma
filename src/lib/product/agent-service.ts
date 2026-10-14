import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "../supabase/server";
import { getAgentProvider, getEmbedder } from "../ai/agent-provider";
import { MockAgentProvider } from "../ai/agent-mock";
import type { AgentProvider } from "../ai/agent-types";
import { qalmaAgent, type AgentRequest } from "../agents/qalma-agent";
import { agentFlags } from "../agents/flags";
import { sourceRevision, trustedAnswer } from "./trusted-answers";
import { modelTier, questionKey } from "./controls";
const pending = new Map<string, Promise<unknown>>();
const localCache = new Map<string, { expires: number; value: unknown }>();
const common = new Set([
  "what is wudu?",
  "what is zakat?",
  "what is the difference between hajj and umrah?",
  "why are there four madhhabs?",
]);
function providerEnvironment(
  tier: "simple" | "complex",
  provider = process.env.AI_PROVIDER,
) {
  return {
    ...process.env,
    AI_PROVIDER: provider,
    OPENAI_MODEL:
      process.env[
        tier === "simple" ? "OPENAI_FAST_MODEL" : "OPENAI_COMPLEX_MODEL"
      ] || process.env.OPENAI_MODEL,
    ANTHROPIC_MODEL:
      process.env[
        tier === "simple" ? "ANTHROPIC_FAST_MODEL" : "ANTHROPIC_COMPLEX_MODEL"
      ] || process.env.ANTHROPIC_MODEL,
  };
}
export async function productAgent(request: AgentRequest) {
  if (request.task !== "ask" && request.task !== "tutor")
    throw new Error("Unsupported public task");
  const flags = agentFlags(),
    task = request.task;
  const released =
    process.env[`QALMA_${task.toUpperCase()}_RELEASE_APPROVED`] === "true" &&
    flags[task];
  const client = await createClient();
  if (client && request.task === "ask") {
    try {
      const { data, error } = await client
        .from("trusted_agent_answers")
        .select("answer")
        .eq("question_key", questionKey(request.question, request.filters))
        .eq("source_revision", sourceRevision)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();
      if (!error && data)
        return trustedAnswer(data.answer, request.question, request.filters);
    } catch {
      /* An unavailable or invalid cache cannot block retrieval. */
    }
  }
  const user = client ? (await client.auth.getUser()).data.user : null;
  const tier = request.task === "ask" ? modelTier(request.question) : "simple";
  let provider: AgentProvider = new MockAgentProvider();
  if (released && user) {
    try {
      provider = getAgentProvider(providerEnvironment(tier));
    } catch {
      /* Safe evidence fallback for missing configuration. */
    }
  }
  const live = provider.name !== "mock";
  const key = createHash("sha256")
    .update(
      JSON.stringify({
        request,
        user: live ? user!.id : "local",
        provider: provider.name,
      }),
    )
    .digest("hex");
  const cacheable =
    !live &&
    request.task === "ask" &&
    common.has(request.question.trim().toLowerCase()) &&
    !Object.keys(request.filters ?? {}).length;
  const cached = cacheable
    ? localCache.get(questionKey(request.question))
    : null;
  if (cached && cached.expires > Date.now()) return cached.value;
  if (pending.has(key)) return pending.get(key)!;
  if (pending.size >= 4) throw new Error("Busy");
  const run = (async () => {
    if (live && client) {
      const { data, error } = await client.rpc("reserve_agent_request", {
        agent_task: task,
      });
      if (error || data !== true)
        throw new Error("Limit reached or service unavailable");
    }
    const started = Date.now();
    let inputTokens = 0,
      outputTokens = 0,
      calls = 0,
      fallback = false;
    const measured: AgentProvider = {
      name: provider.name,
      complete: async (input) => {
        if (inputTokens + outputTokens >= 30000 || ++calls > 5)
          throw new Error("Request token budget reached");
        let r;
        try {
          r = await provider.complete(input);
        } catch (error) {
          // Switch only before a conversation exists: provider tool continuations are not portable.
          const alternate = process.env.AI_FALLBACK_PROVIDER;
          if (
            calls !== 1 ||
            !alternate ||
            alternate === provider.name ||
            !["openai", "anthropic"].includes(alternate) ||
            input.signal?.aborted
          )
            throw error;
          provider = getAgentProvider(providerEnvironment(tier, alternate));
          fallback = true;
          r = await provider.complete(input);
        }
        inputTokens += r.usage.inputTokens;
        outputTokens += r.usage.outputTokens;
        return r;
      },
    };
    try {
      const result = await qalmaAgent(request, {
        provider: measured,
        flags: { ...flags, ask: true, tutor: true },
        embedder: live ? getEmbedder() : undefined,
      });
      const generated =
        result.agent === "ask"
          ? result.mode === "generated"
          : result.agent === "tutor" && result.backend === "llm-semantic";
      const response = {
        ...(result.agent === "ask"
          ? {
              agent: result.agent,
              mode: result.mode,
              question: result.question,
              claims: result.claims,
              disagreements: result.disagreements,
              uncertainties: result.uncertainties,
              citations: result.citations,
              deeperReadings: result.deeperReadings,
              educationalNote: result.educationalNote,
            }
          : result),
        service: {
          live: live && generated,
          notice:
            live && generated
              ? "Your question and relevant passages are processed by an AI provider. Your history is private."
              : "Source-linked Qalma reading material. A live AI answer is not available for this session.",
        },
      };
      if (cacheable && request.task === "ask")
        localCache.set(questionKey(request.question), {
          expires: Date.now() + 300000,
          value: response,
        });
      return response;
    } finally {
      const prefix = `${provider.name.toUpperCase()}_${tier.toUpperCase()}`;
      const inputRate = Number(process.env[`${prefix}_INPUT_USD_PER_MILLION`]),
        outputRate = Number(process.env[`${prefix}_OUTPUT_USD_PER_MILLION`]);
      const priced =
        !!process.env[`${prefix}_INPUT_USD_PER_MILLION`]?.trim() &&
        !!process.env[`${prefix}_OUTPUT_USD_PER_MILLION`]?.trim() &&
        !fallback &&
        [inputRate, outputRate].every((n) => Number.isFinite(n) && n >= 0);
      console.info(
        "qalma-agent",
        JSON.stringify({
          task,
          provider: provider.name,
          tier,
          fallback,
          latencyMs: Date.now() - started,
          inputTokens,
          outputTokens,
          estimatedCostUsd: priced
            ? (inputTokens * inputRate + outputTokens * outputRate) / 1e6
            : null,
        }),
      );
    }
  })();
  pending.set(key, run);
  try {
    return await run;
  } finally {
    pending.delete(key);
  }
}
