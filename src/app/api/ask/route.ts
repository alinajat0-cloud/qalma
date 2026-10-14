import { allowRequest } from "@/lib/product/controls";
import { z } from "zod";
import { productAgent } from "@/lib/product/agent-service";
import { readProductRequest, privateHeaders } from "@/lib/product/http";
import { filtersSchema } from "@/lib/knowledge/types";
export const maxDuration = 60;
const schema = z
  .object({
    question: z.string().trim().min(2).max(1000),
    filters: filtersSchema.optional(),
  })
  .strict();
export async function POST(request: Request) {
  if (!allowRequest(request))
    return Response.json(
      { error: "Please wait a minute before trying again." },
      { status: 429, headers: { ...privateHeaders, "Retry-After": "60" } },
    );
  let input;
  try {
    input = schema.parse(await readProductRequest(request));
  } catch {
    return Response.json(
      { error: "Please enter a valid question." },
      { status: 400, headers: privateHeaders },
    );
  }
  try {
    return Response.json(await productAgent({ task: "ask", ...input }), {
      headers: privateHeaders,
    });
  } catch {
    return Response.json(
      { error: "Qalma cannot answer right now. Please try again later." },
      { status: 503, headers: privateHeaders },
    );
  }
}
