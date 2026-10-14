import { allowRequest } from "@/lib/product/controls";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { productAgent } from "@/lib/product/agent-service";
import { readProductRequest, privateHeaders } from "@/lib/product/http";
import { questionSchema, groundedQuestion } from "@/lib/recall/engine";
import { tutorEvidence } from "@/lib/tutor/evaluate";
export const maxDuration = 60;
export async function POST(request: Request) {
  if (!allowRequest(request))
    return Response.json(
      { error: "Please wait a minute before trying again." },
      { status: 429, headers: { ...privateHeaders, "Retry-After": "60" } },
    );
  try {
    const { question, answer } = z
      .object({ question: questionSchema, answer: z.string().max(1200) })
      .strict()
      .parse(await readProductRequest(request));
    if (!groundedQuestion(question))
      throw new Error("Question no longer matches source");
    const e = tutorEvidence(question);
    return Response.json(
      await productAgent({
        task: "tutor",
        input: {
          passage: e.context,
          question: question.prompt,
          answer,
          sourceContext: e.qualification,
          expectedConcepts: e.ideas,
        },
      }),
      { headers: privateHeaders },
    );
  } catch {
    return Response.json(
      {
        error:
          "This answer could not be checked. You can still review the reading.",
      },
      { status: 400, headers: privateHeaders },
    );
  }
}

export async function GET() {
  if (
    process.env.QALMA_TUTOR_AGENT_ENABLED !== "true" ||
    process.env.QALMA_TUTOR_RELEASE_APPROVED !== "true" ||
    !["openai", "anthropic"].includes(process.env.AI_PROVIDER ?? "mock")
  )
    return Response.json({ live: false }, { headers: privateHeaders });
  const client = await createClient();
  const user = client ? (await client.auth.getUser()).data.user : null;
  return Response.json({ live: !!user }, { headers: privateHeaders });
}
