import { readingWordCount } from "@/lib/reading/catalog";
import { CulturalImage } from "./cultural-image";
import Link from "next/link";
import { topics } from "@/lib/content/corpus";
import type { Brief, ContentSource, ReadingPath } from "@/lib/content/types";
import { sourceLabels } from "@/lib/content/classify";
import { DemoToggle } from "./demo-actions";
export function EditorialCard({
  brief,
  featured = false,
}: {
  brief: Brief;
  featured?: boolean;
}) {
  const topic = topics.find((t) => t.slug === brief.topic)!;
  return (
    <article
      className={`post editorial-card ${featured ? "featured-post" : ""}`}
      data-content-type={brief.type}
    >
      <div className="post-content">
        <div className="editorial-kicker">
          <span className="post-type">
            {brief.type === "Qalma Brief"
              ? "Qalma Brief"
              : brief.type === "Research Spotlight"
                ? "Research"
                : "Reading"}
          </span>
          <span>
            {brief.type === "From the Wider Discussion"
              ? "External discussion"
              : topic.category}
          </span>
        </div>
        <h2>
          <Link href={`/briefs/${brief.id}`}>{brief.title}</Link>
        </h2>
        <p className="card-description">
          {brief.overview.split(/(?<=[.!?])\s+/)[0]}
        </p>
        {featured && <CulturalImage topic={brief.topic} compact />}
        <div className="source-status">
          Qalma editorial ·{" "}
          {readingWordCount(brief.id)
            ? `${Math.ceil(readingWordCount(brief.id) / 200)} min read`
            : "Reading introduction"}{" "}
          · {brief.sourceIds.length} sources
        </div>
        <div className="post-footer">
          <Link className="text-link" href={`/briefs/${brief.id}`}>
            Read →
          </Link>
          <DemoToggle id={`brief-${brief.id}`} />
        </div>
      </div>
    </article>
  );
}
export function ResearchSource({ source: s }: { source: ContentSource }) {
  return (
    <article className="research-source" id={s.id}>
      <div className="source-badges">
        <span>{sourceLabels[s.source_type]}</span>
        <span>{s.perspective_label}</span>
      </div>
      <h3>
        <Link href={`/sources/${s.id}`}>{s.title}</Link>
      </h3>
      <p>
        {s.author} · {s.institution}
      </p>
      <small>
        {s.published_at
          ? `Published ${s.published_at}`
          : "Publication date not recorded"}{" "}
        ·{" "}
        {s.open_access === true
          ? "Free to read"
          : s.open_access === false
            ? "Full text may require access"
            : "Access status unconfirmed"}
      </small>
      <div className="post-footer">
        <a
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link"
        >
          Open original ↗
        </a>
        <DemoToggle id={s.id} />
        <Link className="text-link" href={`/sources/${s.id}`}>
          Provenance
        </Link>
      </div>
    </article>
  );
}
export function CollectionCard({ collection: c }: { collection: ReadingPath }) {
  return (
    <article className="collection-card">
      <span className="eyebrow">LEARNING PATH · {c.items.length} TOPICS</span>
      <h3>
        <Link href={`/collections/${c.id}`}>{c.title}</Link>
      </h3>
      <p>{c.description}</p>
      <div className="post-footer">
        <Link className="text-link" href={`/collections/${c.id}`}>
          Follow the reading path →
        </Link>
        <DemoToggle id={`collection-${c.id}`} />
      </div>
    </article>
  );
}
