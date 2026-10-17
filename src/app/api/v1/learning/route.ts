import { z } from "zod";
import {
  journeys,
  lessons,
  questions,
  profileSchema,
  stateSchema,
  today,
  finishLesson,
  review,
} from "../../../../../packages/learning";
import { allowRequest } from "@/lib/product/controls";
import { readProductRequest, privateHeaders } from "@/lib/product/http";
const command = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("today"),
    profile: profileSchema,
    state: stateSchema,
  }),
  z.object({
    action: z.literal("complete"),
    lessonId: z.string(),
    state: stateSchema,
  }),
  z.object({
    action: z.literal("review"),
    conceptId: z.string(),
    confidence: z.enum(["revisit", "mostly", "comfortable"]),
    state: stateSchema,
  }),
]);
export function GET() {
  return Response.json({
    version: 1,
    mode: "local-progress",
    journeys,
    lessons,
    questions,
  });
}
export async function POST(request: Request) {
  if (!allowRequest(request))
    return Response.json(
      { error: "Please try again shortly" },
      { status: 429, headers: privateHeaders },
    );
  try {
    const input = command.parse(await readProductRequest(request, 64000, true));
    const result =
      input.action === "today"
        ? today(input.profile, input.state)
        : input.action === "complete"
          ? finishLesson(input.state, input.lessonId)
          : review(input.state, input.conceptId, input.confidence);
    return Response.json(
      { version: 1, persistence: "device-only", result },
      { headers: privateHeaders },
    );
  } catch {
    return Response.json(
      { error: "Invalid learning request" },
      { status: 400, headers: privateHeaders },
    );
  }
}
