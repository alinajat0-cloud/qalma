import { DailyLearn } from "@/components/daily/app";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DailyLearn journeyId={id} />;
}
