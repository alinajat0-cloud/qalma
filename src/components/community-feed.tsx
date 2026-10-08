"use client";
import { useState } from "react";
import Link from "next/link";
import { briefs, prompts } from "@/lib/content/corpus";
import { EditorialCard } from "./editorial-ui";
import { CreateFlow } from "./create-flow";
export function CommunityFeed({ initial }: { initial?: string }) {
  const [tab, setTab] = useState(
    initial === "Discussions" ? "Questions" : "Wider discussion",
  );
  return (
    <>
      <div className="feed-tabs">
        {["Wider discussion", "Questions", "Your discussion"].map((t) => (
          <button aria-pressed={t === tab} onClick={() => setTab(t)} key={t}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Wider discussion" ? (
        <>
          <p className="feed-intro">
            External essays and public questions, with their provenance intact.
            They are not Qalma posts or a measure of religious authority.
          </p>
          {briefs
            .filter((b) => b.type === "From the Wider Discussion")
            .map((b) => (
              <EditorialCard brief={b} key={b.id} />
            ))}
          <EditorialCard brief={briefs.find((b) => b.id === "madhhab")!} />
        </>
      ) : tab === "Questions" ? (
        <>
          <p className="feed-intro">
            Editorial discussion prompts—not invented conversations.
          </p>
          {prompts.map((p) => (
            <article className="collection-item" key={p.id}>
              <span className="eyebrow">DISCUSSION PROMPT</span>
              <h2>{p.question}</h2>
              <Link href={`/briefs/${p.id}#discussion`} className="text-link">
                Read context & start a discussion →
              </Link>
            </article>
          ))}
        </>
      ) : (
        <section className="empty-panel">
          <h2>The next conversation can begin with you.</h2>
          <p>
            There are no published native discussions in this preview. Prepare a
            private draft with sources; publishing and moderation remain
            disabled.
          </p>
          <CreateFlow discussion />
        </section>
      )}
    </>
  );
}
