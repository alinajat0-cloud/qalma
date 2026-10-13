import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { filtersSchema } from "../knowledge/types";
import { tutorInputSchema } from "./schemas";
import type { AgentRequest } from "./qalma-agent";
const requestSchema = z.discriminatedUnion("task", [
  z
    .object({
      task: z.enum(["ask", "research", "auto"]),
      question: z.string().trim().min(2).max(1500),
      filters: filtersSchema.optional(),
    })
    .strict(),
  z.object({ task: z.literal("tutor"), input: tutorInputSchema }).strict(),
]);
/** Internal API is disabled without a strong server-only token, independent of feature flags. */
export async function handleAgentRequest(
  request: Request,
  token: string | undefined,
  run: (input: AgentRequest) => Promise<unknown>,
) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!token || token.length < 32)
    return Response.json(
      { error: "Agent API disabled" },
      { status: 404, headers },
    );
  const supplied = request.headers.get("authorization") ?? "",
    expected = `Bearer ${token}`;
  if (
    Buffer.byteLength(supplied) !== Buffer.byteLength(expected) ||
    !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))
  )
    return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "JSON required" }, { status: 415, headers });
  let size = 0,
    body = "";
  const reader = request.body?.getReader();
  if (!reader)
    return Response.json(
      { error: "Missing request" },
      { status: 400, headers },
    );
  try {
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 24000) {
        await reader.cancel();
        return Response.json(
          { error: "Request too large" },
          { status: 413, headers },
        );
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return Response.json(
      { error: "Invalid request" },
      { status: 400, headers },
    );
  }
  const parsed = requestSchema.safeParse(
    (() => {
      try {
        return JSON.parse(body);
      } catch {
        return null;
      }
    })(),
  );
  if (!parsed.success)
    return Response.json(
      { error: "Invalid agent request" },
      { status: 400, headers },
    );
  try {
    return Response.json(await run(parsed.data), { headers });
  } catch {
    return Response.json(
      { error: "Agent unavailable, disabled or incorrectly configured" },
      { status: 503, headers },
    );
  }
}
