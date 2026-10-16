import type { Journey, Lesson } from "../../../packages/learning";
// Public origin only. Provider credentials and service-role keys never belong in Expo config.
const origin = process.env.EXPO_PUBLIC_API_URL;
export async function fetchCatalog(): Promise<{
  journeys: Journey[];
  lessons: Lesson[];
}> {
  if (!origin)
    throw new Error("No backend configured; using bundled demo lessons.");
  if (!origin.startsWith("https://"))
    throw new Error("The backend must use HTTPS.");
  const response = await fetch(`${origin.replace(/\/$/, "")}/api/v1/learning`);
  if (!response.ok) throw new Error("The catalog is unavailable.");
  return response.json();
}

import { stateSchema, type LearningState } from "../../../packages/learning";
export async function transition(
  command:
    | { action: "complete"; lessonId: string; state: LearningState }
    | {
        action: "review";
        conceptId: string;
        confidence: "revisit" | "comfortable";
        state: LearningState;
      },
): Promise<LearningState> {
  if (!origin?.startsWith("https://"))
    throw new Error("Backend not configured");
  const response = await fetch(`${origin.replace(/\/$/, "")}/api/v1/learning`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  if (!response.ok) throw new Error("Learning service unavailable");
  return stateSchema.parse((await response.json()).result);
}
