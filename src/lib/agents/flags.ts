export function agentFlags(
  env: Record<string, string | undefined> = process.env,
) {
  return {
    ask: env.QALMA_ASK_AGENT_ENABLED === "true",
    tutor: env.QALMA_TUTOR_AGENT_ENABLED === "true",
    research: env.QALMA_RESEARCH_AGENT_ENABLED === "true",
    ingestion: env.QALMA_INGESTION_AGENT_ENABLED === "true",
  };
}
