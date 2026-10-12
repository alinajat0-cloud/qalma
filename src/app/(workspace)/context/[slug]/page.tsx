import Link from "next/link";
import { notFound } from "next/navigation";
import { contextBriefs } from "@/lib/content/context-briefs";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const b = contextBriefs.find((b) => b.slug === slug);
  if (!b) notFound();
  return (
    <article className="reading-column brief-reading">
      <Link className="text-link" href="/subjects/humanitarian">
        ← Humanitarian issues
      </Link>
      <header className="article-heading">
        <span className="eyebrow">
          CONTEXT BRIEF · EDITORIAL REVIEW PENDING
        </span>
        <h1>{b.title}</h1>
        <small>Sources checked {b.updated} · Not a live news feed</small>
        <h2>60-second overview</h2>
        <p>{b.overview}</p>
      </header>
      {b.sections.map((s) => (
        <section className="article-prose home-section" key={s.title}>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
          <div className="citation-links">
            {s.sources.map((id) => (
              <a
                href={b.sources.find((c) => c.id === id)!.url}
                key={id}
                target="_blank"
                rel="noopener noreferrer"
              >
                {b.sources.find((c) => c.id === id)!.title} ↗
              </a>
            ))}
          </div>
        </section>
      ))}
      <details className="reading-disclosure">
        <summary>Sources, further reading & limits</summary>
        {b.sources.map((s) => (
          <p key={s.id}>
            <a
              className="text-link"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {s.title} ↗
            </a>
            <br />
            {s.role}
          </p>
        ))}
        <p>
          No live totals, unverified quotations or unattributed allegations are
          reproduced. Source selection and summaries need ongoing human
          editorial review.
        </p>
      </details>
      <section className="context-panel">
        <h2>Understand → care → act</h2>
        <p>
          Inspect an official appeal and its terms. Donations take place with
          the provider, not Qalma.
        </p>
        <Link className="button secondary" href={`/give?category=${slug}`}>
          View related aid appeals →
        </Link>
      </section>
    </article>
  );
}
