"use client";
import { useState } from "react";
import Link from "next/link";
import { briefs, readingPaths, topics, authors } from "@/lib/content/corpus";
import { EditorialCard, CollectionCard } from "./editorial-ui";
import { useDemoValue, useLocalState } from "./demo-actions";
import { DiscoveryRail, SearchField } from "./discovery-rail";
import { Interests, parseInterests } from "./interests";
function Followed({ brief }: { brief: (typeof briefs)[number] }) {
  const topic = useDemoValue(`Follow:topic-${brief.topic}`);
  const state = useLocalState();
  const followsAuthor = authors.some(
    (a) =>
      state[`Follow:author-${a.id}`] === "yes" &&
      a.sourceIds.some((id) => brief.sourceIds.includes(id)),
  );
  return topic === "yes" || followsAuthor ? (
    <EditorialCard brief={brief} />
  ) : null;
}
export function LivingFeed() {
  const [tab, setTab] = useState("For You");
  const selected = parseInterests(useDemoValue("interests"));
  const ordered = [...briefs].sort(
    (a, b) =>
      Number(
        selected.includes(topics.find((t) => t.slug === b.topic)!.category),
      ) -
      Number(
        selected.includes(topics.find((t) => t.slug === a.topic)!.category),
      ),
  );
  const path =
    readingPaths.find((p) =>
      p.topics.some((s) =>
        selected.includes(topics.find((t) => t.slug === s)!.category),
      ),
    ) ?? readingPaths[0];
  return (
    <div className="feed-layout">
      <section className="living-feed" aria-label="Home feed">
        <div className="feed-welcome">
          <span className="eyebrow">A WORLD OF QUESTIONS</span>
          <h1>Something worth your time.</h1>
          <p>Real sources. Distinct perspectives. Room to think.</p>
        </div>
        <div className="mobile-search">
          <SearchField id="home-search" />
        </div>
        <Interests />
        <div className="feed-tabs" aria-label="Home feeds">
          {["For You", "Following", "New"].map((t) => (
            <button aria-pressed={tab === t} onClick={() => setTab(t)} key={t}>
              {t}
            </button>
          ))}
        </div>
        <p className="feed-disclosure">
          Source-linked editorial preview · Specialist review pending · No
          synthetic community activity
        </p>
        {tab === "Following" ? (
          <>
            <p className="feed-intro">
              Follow topics in Explore to build this feed. Your follows are
              private to this browser.
            </p>
            {briefs.map((b) => (
              <Followed key={b.id} brief={b} />
            ))}
            <Link className="text-link" href="/explore">
              Find a topic to follow →
            </Link>
          </>
        ) : tab === "New" ? (
          [...briefs]
            .sort((a, b) =>
              (b.revision.at(-1)?.date ?? "").localeCompare(
                a.revision.at(-1)?.date ?? "",
              ),
            )
            .map((b) => <EditorialCard key={b.id} brief={b} />)
        ) : (
          <>
            {ordered.slice(0, 3).map((b, i) => (
              <EditorialCard key={b.id} brief={b} featured={i === 0} />
            ))}
            <CollectionCard collection={path} />
            <EditorialCard brief={briefs.find((b) => b.id === "wider-qadr")!} />
            <div className="compact-learning">
              <span className="eyebrow">EXPLORE · ASK · SAVE</span>
              <h3>A small beginning can lead somewhere.</h3>
              <p>
                Open a source, bring a question, and keep a reading for later.
              </p>
              <Link href="/ask" className="text-link">
                Ask from the corpus →
              </Link>
            </div>
          </>
        )}
        <div className="feed-end">
          <p>Follow another question.</p>
          <Link href="/explore" className="text-link">
            Explore all {topics.length} topics →
          </Link>
        </div>
      </section>
      <DiscoveryRail />
    </div>
  );
}
