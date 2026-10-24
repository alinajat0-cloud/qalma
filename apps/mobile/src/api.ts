import { fetchCampaigns as fetchSharedCampaigns } from "../../../packages/giving/api";
export const apiOrigin = process.env.EXPO_PUBLIC_API_URL;
export const fetchCampaigns = () => fetchSharedCampaigns(apiOrigin);

import {
  lessonTutorResponseSchema,
  lessonTutorRequestSchema,
  type ContextualTutorRequest,
} from "../../../packages/learning/tutor-contract";
export const tutorEnabled =
  process.env.EXPO_PUBLIC_CONTEXTUAL_TUTOR_ENABLED === "true";
export async function requestTutor(request: ContextualTutorRequest) {
  if (!tutorEnabled || !apiOrigin?.startsWith("https://"))
    throw new Error("Tutor unavailable");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55000);
  try {
    const response = await fetch(
      `${apiOrigin.replace(/\/$/, "")}/api/v1/learning/tutor`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lessonTutorRequestSchema.parse(request)),
        signal: controller.signal,
        credentials: "include",
      },
    );
    if (!response.ok) throw new Error("Tutor unavailable");
    return lessonTutorResponseSchema.parse(await response.json());
  } finally {
    clearTimeout(timeout);
  }
}

// Native authenticated-session integration is not yet delivered. A public flag cannot grant it.
export const semanticTutorAvailable = false;
