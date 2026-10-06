import { notFound } from "next/navigation";
import { people } from "@/lib/demo";
import { PublicProfile } from "@/components/public-profile";
export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!people.some((p) => p.id === id)) notFound();
  return <PublicProfile id={id} />;
}
