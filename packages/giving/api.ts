import { z } from "zod";
import { fundraiserSchema } from "./model";
export const campaignResponseSchema = z
  .object({
    version: z.literal(1),
    mode: z.enum(["demo", "published"]),
    campaigns: z.array(fundraiserSchema),
  })
  .refine(
    (v) =>
      v.mode !== "published" ||
      v.campaigns.every((c) => c.state === "published"),
  );
export async function fetchCampaigns(
  origin: string | undefined,
  transport: typeof fetch = fetch,
) {
  if (!origin?.startsWith("https://")) throw new Error("unconfigured");
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await transport(
      `${origin.replace(/\/$/, "")}/api/v1/give`,
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error("unavailable");
    return campaignResponseSchema.parse(await response.json());
  } finally {
    clearTimeout(timer);
  }
}
