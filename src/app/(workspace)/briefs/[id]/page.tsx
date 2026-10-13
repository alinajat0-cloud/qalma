import { FullReading } from "@/components/full-reading";
import { readingEdition, readingWordCount } from "@/lib/reading/catalog";
import { TermText } from "@/components/glossary";
import { ReadingRecall } from "@/components/recall";
import { CulturalImage } from "@/components/cultural-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { briefs, getSources, topics, readingPaths } from "@/lib/content/corpus";
import { ResearchSource } from "@/components/editorial-ui";
import { DemoToggle } from "@/components/demo-actions";
import { CollectionPicker, ReportControl } from "@/components/content-tools";
import { CreateFlow } from "@/components/create-flow";
export default async function BriefPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const b = briefs.find((b) => b.id === id);
  if (!b) notFound();
  const topic = topics.find((t) => t.slug === b.topic)!;
  const sources = getSources(b.sourceIds);
  const edition = readingEdition(id);
  const related = readingPaths.find((p) => p.topics.includes(topic.slug));
  return (
    <article className="reading-column brief-reading">
      <Link href={`/explore/${topic.slug}`} className="text-link">
        ← {topic.title}
      </Link>
      <ReadingRecall brief={b}>
        <header className="article-heading">
          <span className="eyebrow">
            {b.type.toUpperCase()} · {topic.category}
          </span>
          <h1>{b.title}</h1>
          <p className="muted">
            Qalma editorial · {edition?.published ?? b.revision[0]?.date}{" "}
            {edition
              ? `· ${Math.ceil(readingWordCount(edition.id) / 200)} min read`
              : ""}
          </p>
          <details className="reading-disclosure">
            <summary>
              Quick overview · Understand this in about 60 seconds
            </summary>
            <p>
              <TermText text={b.overview} />
            </p>
          </details>
          <a
            className="button primary"
            href={edition ? "#full-reading" : "#perspectives"}
          >
            Read the full explanation ↓
          </a>
        </header>
        <div className="post-footer">
          <DemoToggle id={`brief-${b.id}`} />
          <CollectionPicker item={`brief-${b.id}`} />
          <DemoToggle kind="Follow" id={`topic-${topic.slug}`} />
        </div>
        <nav className="brief-contents" aria-label="On this page">
          <a href={edition ? "#full-reading" : "#perspectives"}>Reading</a>
          <a href="#sources">Sources</a>
          <a href="#recall">Recall</a>
        </nav>
        <CulturalImage topic={b.topic} />
        {edition ? (
          <FullReading reading={edition} />
        ) : (
          <>
            <section className="article-prose">
              <h2>Key ideas</h2>
              <p>
                <TermText text={b.why} />
              </p>
            </section>
            <section className="perspective-list" id="perspectives">
              <h2>Go deeper</h2>
              {b.sections.map((s, i) => (
                <details className="reading-disclosure" key={s.label}>
                  <summary>
                    {String(i + 1).padStart(2, "0")} · {s.label}
                  </summary>
                  <p>
                    <TermText text={s.text} />
                  </p>
                  <div className="citation-links">
                    {getSources(s.sourceIds).map((c) => (
                      <a key={c.id} href={`/sources/${c.id}`}>
                        {c.author} · {c.institution} ↓
                      </a>
                    ))}
                  </div>
                </details>
              ))}
            </section>
          </>
        )}
        <details id="sources" className="reading-disclosure">
          <summary>Sources & further reading · {sources.length}</summary>
          <p className="muted">
            Primary references appear first. Source type describes its role; it
            does not make an interpretation infallible.
          </p>
          {sources.map((s) => (
            <ResearchSource key={s.id} source={s} />
          ))}
        </details>
        {related && (
          <section className="home-section">
            <h2>Continue your reading</h2>
            <Link href={`/collections/${related.id}`} className="text-link">
              {related.title} →
            </Link>
          </section>
        )}
        <details id="discussion" className="reading-disclosure">
          <summary>Optional discussion</summary>
          <section className="context-panel">
            <span className="eyebrow">OPTIONAL DISCUSSION</span>
            <h2>{b.prompt}</h2>
            <p>
              A starting point for your own discussion. No replies or community
              activity have been invented.
            </p>
            <div className="button-row">
              <Link
                className="button secondary"
                href={`/ask?q=${encodeURIComponent(topic.title)}`}
              >
                Ask about {topic.title} →
              </Link>
              <CreateFlow
                initialTitle={b.prompt}
                initialSource={
                  sources.find((s) => s.source_type !== "PUBLIC_DISCUSSION")
                    ?.url
                }
                discussion
              />
            </div>
            {topic.slug === "free-will-qadr" && b.id !== "wider-qadr" && (
              <Link href="/briefs/wider-qadr" className="text-link">
                From the wider discussion: foreknowledge and choice →
              </Link>
            )}
          </section>
        </details>
      </ReadingRecall>
      <details className="moderation-details">
        <summary>Editorial status, limits & corrections</summary>
        <p>
          This is a curated preview, awaiting specialist human review. No
          generated scripture, copied full articles, or automatic production
          publishing. Some sources offer one institution’s perspective; coverage
          is not exhaustive.
        </p>
        {b.revision.map((r) => (
          <p key={r.date}>
            {r.date} · {r.note}
          </p>
        ))}
        <ReportControl />
      </details>
    </article>
  );
}
