import Link from "next/link";
import { notFound } from "next/navigation";
import { topics } from "@/lib/catalog";
import { SourceCard } from "@/components/source-card";
export default async function Topic({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) notFound();
  return (
    <>
      <Link href="/explore" className="text-link">
        All topics
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">{topic.category} · TOPIC PREVIEW</span>
          <h1>{topic.title}</h1>
          <p>{topic.description}</p>
        </div>
      </div>
      <div className="notice">
        This is a development topic record. Source linking, interpretation
        summaries, and learning will arrive in the Explore phase.
      </div>
      <section className="home-section">
        <h2>Primary sources</h2>
        {slug === "free-will-qadr" ? (
          <SourceCard
            source={{
              id: "quran-54-49",
              type: "QURAN",
              title: "Surah Al-Qamar",
              reference: "Qur’an 54:49 · Reference metadata only",
              verified: false,
            }}
          />
        ) : (
          <div className="empty-panel">
            <h3>Make room for the evidence.</h3>
            <p>Verified sources have not yet been linked to this topic.</p>
          </div>
        )}
      </section>
      <section className="home-section">
        <h2>Explore another idea</h2>
        <div className="topic-grid">
          {topics
            .filter((t) => t.slug !== slug)
            .slice(0, 3)
            .map((t) => (
              <Link
                key={t.slug}
                href={`/explore/${t.slug}`}
                className="topic-card"
              >
                <span className="eyebrow">{t.category}</span>
                <h3>{t.title}</h3>
                <p>{t.description}</p>
              </Link>
            ))}
        </div>
      </section>
    </>
  );
}
