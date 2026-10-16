import { createClient } from "@/lib/supabase/server";
import { fundraiserSchema } from "@/lib/giving/model";
import { previewAppeals } from "@/lib/giving/appeals";
export async function GET() {
  const client = await createClient();
  if (!client)
    return Response.json(
      { version: 1, mode: "demo", campaigns: previewAppeals },
      { headers: { "Cache-Control": "no-store" } },
    );
  const { data, error } = await client
    .from("giving_records")
    .select("data")
    .eq("state", "published");
  if (error)
    return Response.json({ error: "Appeals unavailable" }, { status: 503 });
  return Response.json(
    {
      version: 1,
      mode: "published",
      campaigns: (data ?? []).flatMap((row) => {
        const parsed = fundraiserSchema.safeParse(row.data);
        return parsed.success && parsed.data.state === "published"
          ? [parsed.data]
          : [];
      }),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
