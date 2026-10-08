import { notFound, redirect } from "next/navigation";
import { briefs } from "@/lib/content/corpus";
export default async function LegacyPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const legacy: Record<string, string> = {
    "women-scholars": "women-in-islam",
    "understanding-kasb": "free-will-qadr",
    "after-ghazali": "al-ghazali",
    courtyard: "al-andalus",
    "reading-together": "disagreement",
    "library-table": "islamic-golden-age",
    "new-neighbours": "charity",
    water: "charity",
    "scholars-notebook": "hadith-preservation",
  };
  const id = legacy[slug] ?? slug;
  if (!briefs.some((b) => b.id === id)) notFound();
  redirect(`/briefs/${id}`);
}
