"use client";
import Link from "next/link";
import { authors, getSources, topics } from "@/lib/content/corpus";
import { ResearchSource } from "./editorial-ui";
import { DemoToggle, useLocalState } from "./demo-actions";
import { Interests } from "./interests";
export function PublicProfile({ id }: { id?: string }) {
  const state = useLocalState();
  const author = authors.find((a) => a.id === id);
  return author ? (
    <div className="reading-column">
      <div className="page-heading">
        <span className="eyebrow">AUTHOR DIRECTORY · EXTERNAL SCHOLARSHIP</span>
        <h1>{author.name}</h1>
        <p>Explore the author’s work through the linked publications.</p>
      </div>
      <p className="demo-note">
        This is a bibliographic directory entry, not a Qalma member account.
        Following bookmarks this author locally; it does not imply their
        participation or endorsement.
      </p>
      <DemoToggle id={`author-${author.id}`} kind="Follow" />
      {getSources(author.sourceIds).map((s) => (
        <ResearchSource key={s.id} source={s} />
      ))}
    </div>
  ) : (
    <>
      <div className="page-heading">
        <span className="eyebrow">YOUR PRIVATE READING SPACE</span>
        <h1>Your profile and interests.</h1>
        <p>
          Your interests, followed topics, and library belong here. Nothing is
          presented as public activity.
        </p>
      </div>
      <Interests expanded />
      <section className="home-section">
        <h2>Topics you follow</h2>
        {topics
          .filter((t) => state[`Follow:topic-${t.slug}`] === "yes")
          .map((t) => (
            <div className="rail-writer" key={t.slug}>
              <Link href={`/explore/${t.slug}`}>{t.title} →</Link>
              <DemoToggle id={`topic-${t.slug}`} kind="Follow" />
            </div>
          ))}
        <Link href="/explore" className="text-link">
          Find another topic →
        </Link>
      </section>
      <section className="home-section">
        <h2>Authors you follow</h2>
        {authors
          .filter((a) => state[`Follow:author-${a.id}`] === "yes")
          .map((a) => (
            <Link
              className="collection-item"
              href={`/profile/${a.id}`}
              key={a.id}
            >
              {a.name} →
            </Link>
          ))}
        <Link href="/search?q=academic" className="text-link">
          Discover scholarship →
        </Link>
      </section>
      <Link href="/library" className="button secondary">
        Open your library
      </Link>
      <p className="demo-note">
        Browser-local storage only. This preview does not publish a profile or
        sync private activity.
      </p>
      <Link href="/settings" className="text-link">
        Account settings →
      </Link>
    </>
  );
}
