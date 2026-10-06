import Link from "next/link";
import { Byline } from "@/components/community-ui";
import { DemoToggle } from "@/components/demo-actions";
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
      <div className="topic-social">
        <Byline
          id={slug === "al-andalus" ? "sara" : "yusuf"}
          detail="Exploring this topic · Demo activity"
        />
        <DemoToggle id={`topic-${slug}`} />
      </div>
      <div className="context-panel">
        <h2>Explore the connections</h2>
        <p>
          Start with a question, follow a reader’s collection, or make time to
          learn.
        </p>
        <div className="button-row">
          <Link
            className="text-link"
            href={
              slug === "free-will-qadr" ? "/ask?demo=free-will" : "/community"
            }
          >
            Read a conversation →
          </Link>
          <Link className="text-link" href="/collections">
            Explore collections →
          </Link>
          <Link className="text-link" href="/learn">
            Continue learning →
          </Link>
        </div>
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
            <h3>Source reading list</h3>
            <p>
              This topic’s source list is not yet curated. Community demo
              writing is not a substitute for verified evidence.
            </p>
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
