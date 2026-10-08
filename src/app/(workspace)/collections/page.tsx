import Link from "next/link";
import { readingPaths } from "@/lib/content/corpus";
import { CollectionCard } from "@/components/editorial-ui";
export const metadata = { title: "Reading paths" };
export default function Collections() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">QALMA READING PATHS</span>
        <h1>Follow a thread of thought.</h1>
        <p>Start with a question, then read across sources and perspectives.</p>
      </div>
      <Link className="collection-item" href="/collections/understand">
        <span className="eyebrow">YOUR PRIVATE COLLECTION</span>
        <h2>Things I want to understand →</h2>
      </Link>
      <div className="collection-grid">
        {readingPaths.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </div>
    </>
  );
}
