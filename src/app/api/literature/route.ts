import { topics } from "@/lib/content/corpus";
import { discoverLiterature } from "@/lib/academic/discovery";
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("topic");
  const topic = topics.find((t) => t.slug === slug);
  if (!topic)
    return Response.json(
      { error: "Choose an existing topic." },
      { status: 400 },
    );
  const query =
    topic.slug === "free-will-qadr"
      ? "Islamic theology free will predestination"
      : `Islamic studies ${topic.title}`;
  const result = await discoverLiterature(query);
  return Response.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
