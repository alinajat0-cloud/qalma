"use client";
import { useState } from "react";
import Link from "next/link";
import { posts, collections } from "@/lib/demo";
import { PostCard, CollectionCard } from "./community-ui";
import { useDemoValue } from "./demo-actions";
import { DiscoveryRail, SearchField } from "./discovery-rail";
import { TopicArt } from "./topic-art";
function Followed({ post }: { post: (typeof posts)[number] }) {
  const followed = useDemoValue(`Follow:${post.author}`);
  return followed === "yes" ? <PostCard post={post} /> : null;
}
export function LivingFeed() {
  const [tab, setTab] = useState("For You");
  const lesson = useDemoValue("lesson") === "done";
  const review = useDemoValue("review") === "done";
  return (
    <div className="feed-layout">
      <section className="living-feed" aria-label="Home feed">
        <div className="feed-welcome">
          <h1>Something worth your time.</h1>
          <p>Islamic knowledge, through people and sources.</p>
        </div>
        <div className="mobile-search">
          <SearchField id="home-search" />
        </div>
        <div className="feed-tabs" aria-label="Home feeds">
          {["For You", "Following", "New"].map((t) => (
            <button aria-pressed={tab === t} onClick={() => setTab(t)} key={t}>
              {t}
            </button>
          ))}
        </div>
        <p className="feed-disclosure">
          Demo community · Fictional people and activity · Saves stay in this
          browser
        </p>
        {tab === "Following" ? (
          <>
            <p className="feed-intro">
              From writers you follow. Find more voices in{" "}
              <Link href="/community">Community</Link>.
            </p>
            {posts.map((p) => (
              <Followed key={p.id} post={p} />
            ))}
          </>
        ) : tab === "New" ? (
          <>
            <span className="freshness">Recently published</span>
            {posts.map((p) => (
              <PostCard post={p} key={p.id} />
            ))}
          </>
        ) : (
          <>
            <span className="freshness">Worth reading</span>
            <PostCard post={posts[0]} />
            <PostCard post={posts[1]} />
            <Link href="/explore/free-will-qadr" className="feed-topic">
              <TopicArt slug="free-will-qadr" />
              <div>
                <span className="eyebrow">POPULAR THIS WEEK</span>
                <h2>Free Will &amp; Qadr</h2>
                <p>
                  A question about agency. More than one way to approach it.
                </p>
                <span className="text-link">Explore topic →</span>
              </div>
            </Link>
            <div className="compact-learning">
              <span className="eyebrow">CONTINUE</span>
              <h3>
                Free Will &amp; Qadr <span>{lesson ? "75" : "62"}%</span>
              </h3>
              <progress
                value={lesson ? 75 : 62}
                max="100"
                aria-label="Demo learning progress"
              />
              <div>
                <Link href="/learn?view=lesson">Continue →</Link>
                <Link href="/learn?view=review">
                  {review ? "Review complete" : "4 concepts to review"} →
                </Link>
              </div>
            </div>
            <CollectionCard collection={collections[3]} />
            <PostCard post={posts[3]} />
            <PostCard post={posts[2]} />
            <CollectionCard collection={collections[1]} />
            <PostCard post={posts[5]} />
          </>
        )}
        <div className="feed-end">
          <p>You’re caught up with this demo selection.</p>
          <Link href="/explore" className="text-link">
            Follow another idea →
          </Link>
        </div>
      </section>
      <DiscoveryRail />
    </div>
  );
}
