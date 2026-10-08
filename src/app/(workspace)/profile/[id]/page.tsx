import { notFound } from "next/navigation";
import { authors } from "@/lib/content/corpus";
import { PublicProfile } from "@/components/public-profile";
export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!authors.some((p) => p.id === id)) notFound();
  return <PublicProfile id={id} />;
}
