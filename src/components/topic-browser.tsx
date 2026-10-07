"use client";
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
      `${t.title} ${t.description} ${t.category}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <label className="search-field">
        <Search size={19} />
        <span className="sr-only">Search preview topics</span>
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
        {results.length} preview {results.length === 1 ? "topic" : "topics"}
      </p>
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
              <span>
                {t.category === "History"
                  ? "From Sara’s collection"
                  : t.category === "Theology"
                    ? "Discussed by Yusuf"
                    : "Explore topic"}
              </span>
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
