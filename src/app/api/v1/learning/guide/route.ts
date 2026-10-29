import { runTutorRequest } from "../../../../../../packages/learning/guide/service";
import { guideRequestSchema } from "../../../../../../packages/learning/guide/contract";
import { canAccessContent } from "../../../../../../packages/learning/governance/policy";
import {
  trustIndex,
  getPermittedKnowledgeContext,
} from "../../../../../../packages/learning/governance/service";
import { allowRequest } from "@/lib/product/controls";
import { readProductRequest, privateHeaders } from "@/lib/product/http";
/** No paid provider, credentials, logging, profile writes, or editorial mutations. */
export async function POST(request: Request) {
  if (!allowRequest(request))
    return Response.json(
      { error: "Please try again later." },
      { status: 429, headers: privateHeaders },
    );
  try {
    const input = guideRequestSchema.parse(
      await readProductRequest(request, 8000, true),
    );
    const result = await runTutorRequest(input, {
      currentAccess: (context) =>
        canAccessContent(trustIndex, context.lessonId) &&
        trustIndex.contentById.get(context.lessonId)?.contentVersion ===
          context.contentVersion,
      knowledge: (lessonId, conceptId) =>
        getPermittedKnowledgeContext({ lessonId, conceptId }),
    });
    return Response.json(result, { headers: privateHeaders });
  } catch {
    return Response.json(
      {
        error:
          "Guide could not read this lesson context. Your learning is unaffected.",
      },
      { status: 400, headers: privateHeaders },
    );
  }
}
