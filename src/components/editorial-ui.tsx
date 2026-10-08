import Link from "next/link";
import { getSources, topics } from "@/lib/content/corpus";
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
  const names = [
    ...new Set(
      getSources(brief.sourceIds)
        .filter((s) => s.source_type !== "PRIMARY")
        .map((s) => s.institution),
    ),
  ];
  return (
    <article
      className={`post editorial-card ${featured ? "featured-post" : ""}`}
      data-content-type={brief.type}
    >
      <div className="post-content">
        <div className="editorial-kicker">
          <span className="post-type">{brief.type}</span>
          <span>{topic.category}</span>
        </div>
        <h2>
          <Link href={`/briefs/${brief.id}`}>{brief.title}</Link>
        </h2>
        <p>{brief.overview}</p>
        <div className="source-status">
          {brief.sourceIds.length} linked sources ·{" "}
          {names.slice(0, 2).join(" · ")}
        </div>
        <div className="post-footer">
          <Link className="text-link" href={`/briefs/${brief.id}`}>
            Read & explore →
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
      <span className="eyebrow">
        QALMA READING PATH · {c.items.length} TOPICS
      </span>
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
