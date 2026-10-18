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
    const result = await respondToLesson(
      await readProductRequest(request, 12000, true),
      productAgent,
      enabled,
    );
    return Response.json(result, { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: "This lesson request could not be checked." },
      { status: 400, headers: privateHeaders },
    );
  }
}
