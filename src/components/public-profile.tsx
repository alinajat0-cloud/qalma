"use client";
import { useState } from "react";
import Link from "next/link";
import { collections, person, posts } from "@/lib/demo";
import { Avatar, CollectionCard, PostCard } from "./community-ui";
import { DemoNote, DemoToggle } from "./demo-actions";
export function PublicProfile({ id = "ali" }: { id?: string }) {
  const p = person(id);
  const [tab, setTab] = useState("Activity");
  const authored = posts.filter((post) => post.author === id);
  const ownCollections = collections.filter((c) => c.author === id);
  return (
    <>
      <section className="profile-cover">
        <Avatar id={id} large />
        <div>
          <span className="eyebrow">PUBLIC PROFILE · DEMO READER</span>
          <h1>{p.name}</h1>
          <p>
            @{p.handle} · {p.interest}
          </p>
          <p className="profile-bio">{p.bio}</p>
          <div className="profile-counts">
            <span>
              <strong>128</strong> followers
            </span>
            <span>
              <strong>94</strong> following
            </span>
            <span>Illustrative counts</span>
          </div>
        </div>
        {id === "ali" ? (
          <Link href="/profile/edit" className="button secondary small">
            Edit profile
          </Link>
        ) : (
          <DemoToggle id={id} kind="Follow" />
        )}
      </section>
      <DemoNote />
      <div className="recent-topics">
        <span>Recently explored</span>
        <Link href="/explore/free-will-qadr">Qadr</Link>
        <Link href="/explore/al-andalus">Al-Andalus</Link>
        <Link href="/explore/islamic-finance">Riba</Link>
      </div>
      <div className="feed-tabs">
        {["Activity", "Essays", "Discussions", "Collections"].map((t) => (
          <button aria-pressed={tab === t} onClick={() => setTab(t)} key={t}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Collections" ? (
        <div className="collection-grid">
          {ownCollections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      ) : tab === "Activity" ? (
        <>
          <div className="activity-row">
            <span className="eyebrow">TODAY · DEMO ACTIVITY</span>
            <h3>
              {p.name} explored{" "}
              <Link href="/explore/free-will-qadr">Free Will &amp; Qadr</Link>
            </h3>
            <p>Following a question about agency and responsibility.</p>
          </div>
          {ownCollections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
          {authored.slice(0, 2).map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </>
      ) : (
        <>
          {authored
            .filter(
              (post) =>
                post.type === (tab === "Essays" ? "essay" : "discussion"),
            )
            .map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          {!authored.some(
            (post) => post.type === (tab === "Essays" ? "essay" : "discussion"),
          ) && (
            <div className="feed-intro">
              <p>
                {p.name} hasn’t published {tab.toLowerCase()} in this demo.
              </p>
              <Link href={`/community?tab=${tab}`} className="text-link">
                Explore community {tab.toLowerCase()} →
              </Link>
            </div>
          )}
        </>
      )}
    </>
  );
}
