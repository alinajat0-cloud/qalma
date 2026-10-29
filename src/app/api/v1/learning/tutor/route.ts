import { canAccessContent } from "../../../../../../packages/learning/governance/policy";
import {
  trustIndex,
  getPermittedKnowledgeContext,
} from "../../../../../../packages/learning/governance/service";
import { canonicalTutorContext } from "@/lib/tutor/lesson-adapter";
import { respondToLesson } from "@/lib/tutor/lesson-adapter";
import { productAgent } from "@/lib/product/agent-service";
import { allowRequest } from "@/lib/product/controls";
import { readProductRequest, privateHeaders } from "@/lib/product/http";
export const maxDuration = 60;
export async function POST(request: Request) {
  if (!allowRequest(request))
    return Response.json(
      { error: "Please try again later." },
      { status: 429, headers: privateHeaders },
    );
  try {
    // productAgent authenticates the session and reserves a durable per-user quota before any paid call.
    // Native authentication is deliberately not bypassed: anonymous native requests receive self-review.
    const enabled =
      process.env.QALMA_MOBILE_TUTOR_ENABLED === "true" &&
      process.env.QALMA_TUTOR_RELEASE_APPROVED === "true";
    const raw = await readProductRequest(request, 12000, true);
    const context = canonicalTutorContext(raw);
    if (!canAccessContent(trustIndex, context.lesson.id))
      throw new Error("Lesson unavailable");
    const permitted = context.lesson.conceptIds.every(
      (conceptId) =>
        getPermittedKnowledgeContext({ lessonId: context.lesson.id, conceptId })
          .allowed,
    );
    const result = await respondToLesson(
      raw,
      productAgent,
      enabled && permitted,
    );
    return Response.json(result, { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: "This lesson request could not be checked." },
      { status: 400, headers: privateHeaders },
    );
  }
}
