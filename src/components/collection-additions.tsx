"use client";
import Link from "next/link";
import { searchIndex } from "@/lib/discovery";
import { useLocalState, setDemoValue } from "./demo-actions";
export function CollectionAdditions({ id }: { id: string }) {
  const state = useLocalState();
  const items = searchIndex.filter(
    (i) => state[`collection-item:${id}:${i.id}`] === "yes",
  );
  return (
    <>
      {items.map((item) => (
        <article className="collection-item" key={item.id}>
          <span className="eyebrow">{item.kind} · ADDED BY YOU</span>
          <h2>
            <Link href={item.href}>{item.title} →</Link>
          </h2>
          <button
            className="quiet-button"
            onClick={() => setDemoValue(`collection-item:${id}:${item.id}`, "")}
          >
            Remove from collection
          </button>
        </article>
      ))}
      {!items.length && (
        <div className="empty-panel">
          <h2>Your next question belongs here.</h2>
          <p>Use “Add to collection” on a topic, brief, source, or answer.</p>
          <Link href="/explore" className="text-link">
            Explore something to keep →
          </Link>
        </div>
      )}
    </>
  );
}
