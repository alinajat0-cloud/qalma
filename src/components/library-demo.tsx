"use client";
import Link from "next/link";
import { topics } from "@/lib/catalog";
import { collections, posts } from "@/lib/demo";
import { useDemoValue } from "./demo-actions";
import { CollectionCard, PostCard } from "./community-ui";
function SavedPost({ post }: { post: (typeof posts)[number] }) {
  const saved = useDemoValue(`Save:${post.id}`);
  return saved === "yes" ? <PostCard post={post} /> : null;
}
function SavedCollection({
  collection,
}: {
  collection: (typeof collections)[number];
}) {
  const saved = useDemoValue(`Save:collection-${collection.id}`);
  return saved === "yes" ? <CollectionCard collection={collection} /> : null;
}
function SavedTopic({ topic }: { topic: (typeof topics)[number] }) {
  const saved = useDemoValue(`Save:topic-${topic.slug}`);
  return saved === "yes" ? (
    <Link className="collection-item" href={`/explore/${topic.slug}`}>
      {topic.title} · Topic →
    </Link>
  ) : null;
}
export function LibraryDemo() {
  const answer = useDemoValue("Save:free-will-answer");
  return (
    <>
      <p className="demo-note">
        Demo saves stay in this browser. Use Save on an essay, discussion,
        collection or demo answer to add it here.
      </p>
      <h2>Your collection</h2>
      <CollectionCard collection={collections[0]} />
      <h2 className="spaced-heading">Saved in this browser</h2>
      {topics.map((t) => (
        <SavedTopic key={t.slug} topic={t} />
      ))}
      {answer === "yes" && (
        <Link href="/ask?demo=free-will" className="collection-item">
          Free will: a comparison · Demo answer →
        </Link>
      )}
      {collections.map((c) => (
        <SavedCollection key={c.id} collection={c} />
      ))}
      {posts.map((p) => (
        <SavedPost key={p.id} post={p} />
      ))}
      <Link href="/collections" className="button secondary">
        Discover public collections →
      </Link>
    </>
  );
}
