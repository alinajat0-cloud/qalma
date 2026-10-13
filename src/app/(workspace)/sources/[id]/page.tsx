import { readingEditions } from "@/lib/reading/catalog";
import { TermText } from "@/components/glossary";
import Link from "next/link";
import { notFound } from "next/navigation";
import { sources, topics, briefs, authors } from "@/lib/content/corpus";
import { ResearchSource, EditorialCard } from "@/components/editorial-ui";
import { PrivateNote, CollectionPicker } from "@/components/content-tools";
import { reusePolicy } from "@/lib/content/licensing";
export default async function SourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const s = sources.find((s) => s.id === id);
  if (!s) notFound();
  const editions = readingEditions.filter((r) => r.sourceIds.includes(s.id));
  return (
    <div className="reading-column">
      <Link className="text-link" href="/search">
        ← Search sources
      </Link>
      <div className="page-heading">
        <span className="eyebrow">SOURCE RECORD</span>
        <h1>{s.title}</h1>
      </div>
      <ResearchSource source={s} />
      <div className="post-footer">
        <CollectionPicker item={s.id} />
        <PrivateNote id={s.id} />
      </div>
      {editions.length > 0 && (
        <section className="article-prose">
          <h2>Understand this source in context</h2>
          <p>
            Original Qalma explanations, with direct links to the full readings.
            These paragraphs explain how the source contributes; they are not
            copied source text.
          </p>
          {editions.slice(0, 3).map((r) => (
            <section key={r.id}>
              <h3>
                <Link href={`/briefs/${r.id}#full-reading`}>
                  {briefs.find((b) => b.id === r.id)?.title} →
                </Link>
              </h3>
              {r.sections
                .filter((section) => section.sourceIds.includes(s.id))
                .slice(0, 2)
                .map((section) => (
                  <div key={section.id}>
                    <p>
                      <TermText text={section.authorArgument} />
                    </p>
                    <p>
                      <strong>In simple terms: </strong>
                      <TermText text={section.explanation} />
                    </p>
                  </div>
                ))}
            </section>
          ))}
        </section>
      )}
      <a
        className="button primary"
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Read the original at {s.institution} ↗
      </a>
      <details className="reading-disclosure">
        <summary>Provenance, availability & reuse</summary>
        <dl className="provenance-grid">
          <dt>Attribution</dt>
          <dd>{s.author}</dd>
          <dt>Perspective</dt>
          <dd>{s.perspective_label}</dd>
          <dt>Tradition / school</dt>
          <dd>
            {[s.tradition_label, s.school_label].filter(Boolean).join(" · ") ||
              "Not assigned"}
          </dd>
          <dt>Peer review</dt>
          <dd>
            {s.peer_reviewed === null
              ? "Not independently confirmed"
              : s.peer_reviewed
                ? "Confirmed"
                : "Not peer reviewed"}
          </dd>
          <dt>Licence</dt>
          <dd>{s.license_type} · Metadata and outbound link only</dd>
          <dt>Record checked</dt>
          <dd>
            {s.last_verified_at} · {s.verification_status.replaceAll("_", " ")}
          </dd>
          <dt>Editorial state</dt>
          <dd>Pending specialist review</dd>
          {s.doi && (
            <>
              <dt>DOI</dt>
              <dd>{s.doi}</dd>
            </>
          )}
          {s.verse && (
            <>
              <dt>Verse identifier</dt>
              <dd>{s.verse} · No translation reproduced</dd>
            </>
          )}
        </dl>
        <p>{s.provenance.note}</p>
        <p>{reusePolicy(s).note}</p>
      </details>
      <section className="home-section">
        <h2>Follow the author’s work</h2>
        {authors
          .filter((a) => a.sourceIds.includes(s.id))
          .map((a) => (
            <Link
              key={a.id}
              href={`/profile/${a.id}`}
              className="collection-item"
            >
              {a.name} →
            </Link>
          ))}
        <p className="muted">
          Author directory entries link to real works. They are not Qalma member
          profiles or endorsements.
        </p>
      </section>
      <section className="home-section">
        <h2>Explore the connections</h2>
        <div className="filter-row">
          {topics
            .filter((t) => s.topics.includes(t.slug))
            .map((t) => (
              <Link
                className="button secondary small"
                key={t.slug}
                href={`/explore/${t.slug}`}
              >
                {t.title}
              </Link>
            ))}
        </div>
        {briefs
          .filter((b) => b.sourceIds.includes(s.id))
          .slice(0, 2)
          .map((b) => (
            <EditorialCard key={b.id} brief={b} />
          ))}
      </section>
    </div>
  );
}
