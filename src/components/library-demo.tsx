"use client";
import { useState } from "react";
import Link from "next/link";
import { searchIndex } from "@/lib/discovery";
import { useLocalState, DemoToggle } from "./demo-actions";
import { PrivateNote, CollectionPicker } from "./content-tools";
export function LibraryDemo() {
  const [filter, setFilter] = useState("All"),
    [q, setQ] = useState("");
  const state = useLocalState();
  const results = searchIndex.filter(
    (i) =>
      state[`Save:${i.id}`] === "yes" &&
      (filter === "All" || i.kind === filter) &&
      i.title.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <Link className="collection-item" href="/collections/understand">
        <span className="eyebrow">PRIVATE COLLECTION</span>
        <h2>Things I want to understand →</h2>
      </Link>
      <label className="search-field">
        <span className="sr-only">Search library</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search your saved readings…"
        />
      </label>
      <div className="feed-tabs" aria-label="Library filters">
        {["All", "Sources", "Topics", "Answers", "Briefs", "Collections"].map(
          (t) => (
            <button
              key={t}
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ),
        )}
      </div>
      <p className="demo-note">
        Only your own saves appear here. Notes and interests stay in this
        browser; no account sync is enabled.
      </p>
      <p role="status">
        {results.length} saved {results.length === 1 ? "reading" : "readings"}
      </p>
      {results.map((item) => (
        <article className="library-row" key={item.id}>
          <div>
            <span className="eyebrow">{item.kind}</span>
            <h2>
              <Link href={item.href}>{item.title} →</Link>
            </h2>
          </div>
          <div className="library-tools">
            <DemoToggle id={item.id} />
            <CollectionPicker item={item.id} />
            <PrivateNote id={item.id} />
          </div>
        </article>
      ))}
      {!results.length && (
        <div className="empty-panel">
          <h2>Leave room for something worth returning to.</h2>
          <p>Save a topic, source, brief, or Ask reading map.</p>
          <Link href="/explore" className="text-link">
            Find your first reading →
          </Link>
        </div>
      )}
    </>
  );
}
