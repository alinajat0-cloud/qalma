"use client";
import { ontology, normalizeQuestion } from "@/lib/content/ontology";
import { TopicArt } from "./topic-art";
import { useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { categories, topics } from "@/lib/catalog";
export function TopicBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const results = topics.filter(
    (t) =>
      (category === "All" || t.category === category) &&
      `${t.title} ${t.description} ${t.category} ${t.aliases.join(" ")} ${ontology
        .filter((d) => d[2] === t.slug)
        .map((d) => d[0] + " " + d[1])
        .join(" ")}`
        .toLowerCase()
        .includes(normalizeQuestion(query)),
  );
  return (
    <>
      <label className="search-field">
        <Search size={19} />
        <span className="sr-only">Filter topics</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topics…"
        />
      </label>
      <div className="filter-row" aria-label="Topic categories">
        {["All", ...categories].map((c) => (
          <button
            aria-pressed={c === category}
            key={c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="muted results-count" aria-live="polite">
        {results.length} curated {results.length === 1 ? "topic" : "topics"}
      </p>
      <details className="reading-disclosure">
        <summary>
          Browse the wider knowledge map · {ontology.length} domains
        </summary>
        <p>
          Each domain links to the closest available reading. Coverage is
          growing; a link does not imply a complete treatment.
        </p>
        <div className="ontology-grid">
          {ontology.map(([label, aliases, slug]) => (
            <Link key={label} href={`/explore/${slug}`} title={aliases}>
              {label} →
            </Link>
          ))}
        </div>
      </details>
      <div className="topic-grid">
        {results.map((t) => (
          <Link href={`/explore/${t.slug}`} className="topic-card" key={t.slug}>
            <TopicArt slug={t.slug} />
            <div className="topic-top">
              <span>{t.category}</span>
              <span>{t.number}</span>
            </div>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <div className="topic-bottom">
              <span>Explore sources & perspectives</span>
              <ArrowUpRight size={17} />
            </div>
          </Link>
        ))}
      </div>
      {!results.length && (
        <div className="empty-panel">
          <h2>No matching topics yet.</h2>
          <p>Try a broader question or another category.</p>
          <button
            className="button secondary"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
