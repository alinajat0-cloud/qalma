import { AcademicLiterature } from "@/components/academic-literature";
import Link from "next/link";
import { notFound } from "next/navigation";
import { topics, briefs, getSources, readingPaths } from "@/lib/content/corpus";
import {
  EditorialCard,
  ResearchSource,
  CollectionCard,
} from "@/components/editorial-ui";
import { DemoToggle } from "@/components/demo-actions";
import { CollectionPicker } from "@/components/content-tools";
import { TopicArt } from "@/components/topic-art";
export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = topics.find((t) => t.slug === slug);
  if (!t) notFound();
  return (
    <>
      <Link href="/explore" className="text-link">
        ← All topics
      </Link>
      <header className="topic-detail-heading">
        <div>
          <span className="eyebrow">{t.category} · TOPIC</span>
          <h1>{t.title}</h1>
          <p>{t.description}</p>
          <div className="post-footer">
            <DemoToggle id={`topic-${slug}`} kind="Follow" />
            <DemoToggle id={`topic-${slug}`} />
            <CollectionPicker item={`topic-${slug}`} />
          </div>
        </div>
        <TopicArt slug={slug} />
      </header>
      <div className="feed-layout">
        <section>
          {briefs
            .filter((b) => b.topic === slug)
            .map((b) => (
              <EditorialCard key={b.id} brief={b} />
            ))}
          <AcademicLiterature topic={slug} />
          <details className="reading-disclosure">
            <summary>Curated sources</summary>
            {getSources(t.sourceIds).map((s) => (
              <ResearchSource key={s.id} source={s} />
            ))}
          </details>
        </section>
        <aside className="discovery-rail">
          <section>
            <h2>Continue with a question</h2>
            <Link
              href={`/ask?q=${encodeURIComponent(t.title)}`}
              className="text-link"
            >
              Ask about {t.title} →
            </Link>
          </section>
          {readingPaths
            .filter((p) => p.topics.includes(slug))
            .slice(0, 2)
            .map((p) => (
              <CollectionCard key={p.id} collection={p} />
            ))}
          <section>
            <h2>Related topics</h2>
            {topics
              .filter((p) => p.slug !== slug && p.category === t.category)
              .slice(0, 4)
              .map((p) => (
                <Link
                  className="rail-collection"
                  key={p.slug}
                  href={`/explore/${p.slug}`}
                >
                  {p.title} →
                </Link>
              ))}
          </section>
        </aside>
      </div>
    </>
  );
}
