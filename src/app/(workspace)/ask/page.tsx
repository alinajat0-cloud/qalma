import { AskDemo } from "@/components/ask-demo";
export const metadata = { title: "Ask Qalma" };
export default async function Ask({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; demo?: string }>;
}) {
  const { q, demo } = await searchParams;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">ASK QALMA</span>
        <h1>Start with your question.</h1>
        <p>
          Get a cited explanation, compare scholarly perspectives and find your
          next reading.
        </p>
      </div>
      <AskDemo
        initial={q ?? (demo === "free-will" ? "Free will and qadr" : "")}
      />
    </>
  );
}
