"use client";
import { useState } from "react";
import Link from "next/link";
import { searchIndex } from "@/lib/discovery";
import { useDemoValue } from "./demo-actions";
import { PrivateNote, CollectionPicker } from "./content-tools";
const items = [
  {
    id: "quran-54-49",
    kind: "Sources",
    title: "Qur’an 54:49 · Al-Qamar",
    href: "https://quran.com/54/49",
    seed: true,
  },
  ...searchIndex
    .filter((r) => r.kind !== "People" && r.kind !== "Sources")
    .map((r) => ({ ...r, seed: r.id === "collection-verses" })),
  {
    id: "free-will-answer",
    kind: "Answers",
    title: "Free will: a comparison",
    href: "/ask?demo=free-will",
    seed: false,
  },
];
function LibraryItem({ item }: { item: (typeof items)[number] }) {
  const saved = useDemoValue(`Save:${item.id}`);
  if (!item.seed && saved !== "yes") return null;
  return (
    <article className="library-row">
      <div>
        <span className="eyebrow">
          {item.kind}
          {item.seed ? " · SAMPLE LIBRARY" : ""}
        </span>
        <h2>
          <Link
            href={item.href}
            {...(item.href.startsWith("https")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {item.title} →
          </Link>
        </h2>
      </div>
      <div className="library-tools">
        <CollectionPicker item={item.id} />
        <PrivateNote id={item.id} />
      </div>
    </article>
  );
}
export function LibraryDemo() {
  const [filter, setFilter] = useState("All");
  const [q, setQ] = useState("");
  return (
    <>
      <label className="search-field">
        <span className="sr-only">Search library</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search your library…"
        />
      </label>
      <div className="feed-tabs" aria-label="Library filters">
        {["All", "Sources", "Topics", "Answers", "Essays", "Collections"].map(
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
        Two sample items to begin with. Saves, notes and collection additions
        stay in this browser and are not shared with anyone.
      </p>
      <section aria-label="Library results">
        {items
          .filter(
            (i) =>
              (filter === "All" || i.kind === filter) &&
              i.title.toLowerCase().includes(q.toLowerCase()),
          )
          .map((item) => (
            <LibraryItem item={item} key={item.id} />
          ))}
      </section>
      <p className="library-help">
        Looking for more? Save something from the feed to keep it here.
      </p>
      <Link href="/home" className="text-link">
        Back to your feed →
      </Link>
    </>
  );
}
