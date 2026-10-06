import { AskDemo } from "@/components/ask-demo";
export const metadata = { title: "Ask Qalma" };
export default async function Ask({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const { demo } = await searchParams;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">ASK QALMA</span>
        <h1>Start with your question.</h1>
        <p>
          Explore an answer, compare perspectives, and see where the sources
          lead.
        </p>
      </div>
      <AskDemo open={demo === "free-will"} />
    </>
  );
}
