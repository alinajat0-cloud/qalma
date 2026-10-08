import { LearnDemo } from "@/components/learn-demo";
import { DemoNote } from "@/components/demo-actions";
export const metadata = { title: "Learn" };
export default async function Learn({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await searchParams;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">LEARN AT YOUR OWN PACE</span>
        <h1>Read. Recall. Return.</h1>
        <p>Keep building understanding, one thoughtful session at a time.</p>
      </div>
      <DemoNote />
      <LearnDemo />
    </>
  );
}
