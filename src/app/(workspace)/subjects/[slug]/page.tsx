import Link from "next/link";
import { notFound } from "next/navigation";
import { subjects } from "@/lib/learning/subjects";
import { briefs, topics, readingPaths, authors } from "@/lib/content/corpus";
import { EditorialCard, CollectionCard } from "@/components/editorial-ui";
import { glossary } from "@/lib/learning/glossary";
import { TermButton } from "@/components/glossary";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const subject = subjects.find((s) => s.slug === slug);
  if (!subject) notFound();
  const readings = briefs.filter(
    (b) =>
      subject.topics.includes(b.topic) &&
      b.type !== "From the Wider Discussion",
  );
  const ids = new Set(readings.flatMap((b) => b.sourceIds));
  return (
    <>
      <Link href="/explore" className="text-link">
        ← All subjects
      </Link>
      <header className="page-heading">
        <span className="eyebrow">SUBJECT GUIDE</span>
        <h1>{subject.title}</h1>
        <p>
          {subject.description} Start with one brief, check its sources, then
          test what you remember.
        </p>
      </header>
      <section className="home-section">
        <h2>Key concepts</h2>
        <div className="filter-row">
          {subject.topics.map((slug) => (
            <Link
              className="button secondary small"
              key={slug}
              href={`/explore/${slug}`}
            >
              {topics.find((t) => t.slug === slug)?.title} →
            </Link>
          ))}
        </div>
      </section>
      {["humanitarian", "contemporary"].includes(slug) && (
        <section className="context-panel">
          <h2>Humanitarian context briefs</h2>
          <p>
            Source-linked introductions, with dates and uncertainty made
            visible.
          </p>
          <Link className="rail-collection" href="/context/sudan">
            Understanding the humanitarian crisis in Sudan →
          </Link>
          <Link className="rail-collection" href="/context/palestine">
            Understanding humanitarian needs in Gaza and the State of Palestine
            →
          </Link>
        </section>
      )}
      <section className="home-section">
        <h2>Start reading</h2>
        {readings.slice(0, 3).map((b) => (
          <EditorialCard key={b.id} brief={b} />
        ))}
      </section>
      <section className="home-section">
        <h2>Related glossary terms</h2>
        <div className="citation-links">
          {subject.terms.map((id) => (
            <TermButton key={id} term={glossary.find((t) => t.id === id)!} />
          ))}
        </div>
      </section>
      <details className="reading-disclosure">
        <summary>Scholars, thinkers & key sources</summary>
        {authors
          .filter((a) => a.sourceIds.some((id) => ids.has(id)))
          .slice(0, 6)
          .map((a) => (
            <Link
              key={a.id}
              className="rail-collection"
              href={`/profile/${a.id}`}
            >
              {a.name} · Bibliographic directory →
            </Link>
          ))}
        <p>
          Sources are linked within each brief and topic. Author entries do not
          imply participation in Qalma.
        </p>
      </details>
      <section className="home-section">
        <h2>Learning paths</h2>
        {readingPaths
          .filter((p) => p.topics.some((t) => subject.topics.includes(t)))
          .slice(0, 2)
          .map((p) => (
            <CollectionCard key={p.id} collection={p} />
          ))}
      </section>
      <section className="home-section">
        <h2>Ask about this subject</h2>
        {readings.slice(0, 3).map((b) => (
          <Link
            className="rail-collection"
            key={b.id}
            href={`/ask?q=${encodeURIComponent(b.title)}`}
          >
            {b.title} →
          </Link>
        ))}
      </section>
    </>
  );
}
