"use client";
import { useState } from "react";
import Link from "next/link";
import { people, posts, collections } from "@/lib/demo";
import { Byline, PostCard, CollectionCard } from "./community-ui";
import { DemoToggle, useDemoValue } from "./demo-actions";
const tabs = ["For You", "Following", "Essays", "Discussions", "Stories"];
function FollowedPost({ post }: { post: (typeof posts)[number] }) {
  const following = useDemoValue(`Follow:${post.author}`);
  return following === "yes" ? <PostCard post={post} /> : null;
}
export function CommunityFeed({ initial = "For You" }: { initial?: string }) {
  const [tab, setTab] = useState(tabs.includes(initial) ? initial : "For You");
  const filtered = posts.filter((p) =>
    tab === "Essays"
      ? p.type === "essay"
      : tab === "Discussions"
        ? p.type === "discussion"
        : tab === "Stories"
          ? p.type === "story"
          : true,
  );
  return (
    <>
      <div className="feed-tabs" aria-label="Community feeds">
        {tabs.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="editorial-columns">
        <section aria-label={`${tab} feed`}>
          <div className="feed-intro">
            <span className="eyebrow">
              {tab === "For You"
                ? "A FEW VOICES WORTH YOUR TIME"
                : tab.toUpperCase()}
            </span>
            <p>
              {tab === "Following"
                ? "Follow a demo writer to add their posts here. Your selection stays in this browser."
                : "Thoughtful writing, open questions, and the people behind them."}
            </p>
          </div>
          {tab === "Following"
            ? posts.map((p) => <FollowedPost key={p.id} post={p} />)
            : filtered.map((p) => <PostCard key={p.id} post={p} />)}
        </section>
        <aside className="reader-aside">
          <h2>Meet the readers</h2>
          <p>Fictional profiles. Real possibilities for the community.</p>
          {people.slice(1).map((p) => (
            <div className="follow-row" key={p.id}>
              <Byline id={p.id} detail={p.interest} />
              <DemoToggle kind="Follow" id={p.id} />
            </div>
          ))}
          <hr />
          <CollectionCard collection={collections[3]} />
          <h3>A conversation, with care.</h3>
          <p>
            Ask in good faith. Distinguish a source from an opinion. Leave room
            for another perspective.
          </p>
          <Link href="/collections" className="text-link">
            Browse public collections →
          </Link>
        </aside>
      </div>
    </>
  );
}
