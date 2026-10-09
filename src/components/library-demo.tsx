"use client";
import { useState } from "react";
import Link from "next/link";
import { searchIndex } from "@/lib/discovery";
import { useLocalState, DemoToggle } from "./demo-actions";
import { PrivateNote, CollectionPicker } from "./content-tools";
import { RecallDashboard } from "./recall";
export function LibraryDemo() {
  const [tab, setTab] = useState("Saved"),
    [q, setQ] = useState("");
  const state = useLocalState();
  const results = searchIndex.filter(
    (i) =>
      state[`Save:${i.id}`] === "yes" &&
      i.title.toLowerCase().includes(q.toLowerCase()),
  );
  const notes = Object.entries(state).filter(
    ([key, value]) =>
      (key.startsWith("note:") || key.startsWith("highlight:")) && value,
  );
  return (
    <>
      <div className="feed-tabs" aria-label="Library sections">
        {["Saved", "Collections", "Notes", "Recall"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <p className="demo-note">
        Your own reading space, saved in this browser. Account sync is not
        enabled.
      </p>
      {tab === "Recall" ? (
        <RecallDashboard />
      ) : tab === "Collections" ? (
        <Link className="collection-item" href="/collections/understand">
          <span className="eyebrow">PRIVATE COLLECTION</span>
          <h2>Things I want to understand →</h2>
        </Link>
      ) : tab === "Notes" ? (
        <>
          {notes.length ? (
            notes.map(([key, value]) => {
              const id = key.startsWith("highlight:")
                ? `brief-${key.slice(10)}`
                : key.slice(5);
              const item = searchIndex.find((i) => i.id === id);
              return (
                <article className="library-row" key={key}>
                  <div>
                    <span className="eyebrow">
                      {key.startsWith("highlight:")
                        ? "SAVED PASSAGE"
                        : "PRIVATE NOTE"}
                    </span>
                    <h3>
                      {item ? (
                        <Link href={item.href}>{item.title} →</Link>
                      ) : (
                        "Your reading note"
                      )}
                    </h3>
                    <p className="saved-note">{value}</p>
                    <PrivateNote id={id} />
                  </div>
                </article>
              );
            })
          ) : (
            <div className="empty-panel">
              <h2>A place for your thoughts.</h2>
              <p>
                Select a passage in a brief or add a note to a saved reading.
              </p>
            </div>
          )}
        </>
      ) : (
        <>
          <label className="search-field">
            <span className="sr-only">Search library</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search saved readings…"
            />
          </label>
          <p role="status">{results.length} saved readings</p>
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
              <h2>Something worth returning to.</h2>
              <p>Save a topic, source, brief or Ask answer.</p>
              <Link href="/explore" className="text-link">
                Find your first reading →
              </Link>
            </div>
          )}
        </>
      )}
    </>
  );
}
