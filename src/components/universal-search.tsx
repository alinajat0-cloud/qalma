"use client";
import { useState } from "react";
import Link from "next/link";
import { searchQalma } from "@/lib/discovery";
export function UniversalSearch({ initial = "" }: { initial?: string }) {
  const [q, setQ] = useState(initial);
  const results = searchQalma(q);
  const groups = [...new Set(results.map((r) => r.kind))];
  return (
    <div className="search-page">
      <h1>Search Qalma</h1>
      <p>Find an idea, a writer, or a place to start.</p>
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <span className="sr-only">Search everything</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try qadr, Al-Andalus, or Kara Richardson…"
        />
      </label>
      <p className="demo-note">
        Curated source index · Topics, questions, sources, authors, reading
        paths, and briefs. Scripture results are references, never generated
        text.
      </p>
      {!q.trim() ? (
        <div className="search-suggestions">
          {["qadr", "women", "Al-Andalus", "Kara Richardson"].map((t) => (
            <button
              className="button secondary small"
              onClick={() => setQ(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
      ) : (
        <>
          <p role="status" className="results-count">
            {results.length} results
          </p>
          {groups.map((group) => (
            <section className="search-group" key={group}>
              <h2>{group}</h2>
              {results
                .filter((r) => r.kind === group)
                .map((r) => (
                  <Link
                    key={r.id}
                    href={r.href}
                    className="search-result"
                    {...(r.href.startsWith("https")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <div>
                      <h3>{r.title}</h3>
                      <p>{r.detail}</p>
                    </div>
                    <span aria-hidden="true">↗</span>
                  </Link>
                ))}
            </section>
          ))}
          {!results.length && (
            <p className="feed-intro">
              No results in this preview. Try a broader term; the complete
              source, scholar and book catalogues are not indexed yet.
            </p>
          )}
        </>
      )}
    </div>
  );
}
