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
          Retrieve a reading map, compare perspectives, and inspect the
          evidence.
        </p>
      </div>
      <AskDemo
        initial={q ?? (demo === "free-will" ? "Free will and qadr" : "")}
      />
    </>
  );
}
