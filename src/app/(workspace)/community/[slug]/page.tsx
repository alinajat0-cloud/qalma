import Link from "next/link";
import { ReportControl, CollectionPicker } from "@/components/content-tools";
import { notFound } from "next/navigation";
import { posts } from "@/lib/demo";
import { Byline, StoryArt } from "@/components/community-ui";
import { DemoNote, DemoToggle } from "@/components/demo-actions";
export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = posts.find((p) => p.id === slug);
  if (!p) notFound();
  return (
    <article className="reading-column">
      <Link
        href={`/community?tab=${p.type === "essay" ? "Essays" : p.type === "story" ? "Stories" : "Discussions"}`}
        className="text-link"
      >
        ← Community
      </Link>
      <header className="article-heading">
        <span className="eyebrow">
          {p.type.toUpperCase()} · {p.category.toUpperCase()}
        </span>
        <h1>{p.title}</h1>
        <p>{p.excerpt}</p>
        <Byline id={p.author} detail={`${p.minutes} min read · ${p.time}`} />
      </header>
      <div className="source-status">
        Community {p.type === "discussion" ? "question" : "reflection"} · Sample
        content, not verified scholarship
      </div>
      <DemoNote />
      {p.type === "story" && (
        <>
          <StoryArt variant={p.id} />
          <small className="art-caption">
            Editorial illustration · {p.place} · Fictional vignette
          </small>
        </>
      )}
      <div className="article-prose">
        {p.body.map((b) => (
          <p key={b}>{b}</p>
        ))}
      </div>
      <div className="post-footer">
        <DemoToggle id={p.id} />
        <DemoToggle id={p.author} kind="Follow" />
      </div>
      <div className="post-footer">
        <CollectionPicker item={p.id} />
        <ReportControl />
      </div>
      <details className="moderation-details">
        <summary>Source status, reply controls & corrections</summary>
        <p>
          Sample editorial content · No expert verification. Replies are
          read-only. A live post would require moderation review before
          publication. No takfir, harassment or coordinated targeting.
          Corrections should name the claim and source, with a visible revision
          history.
        </p>
        <p>No corrections have been submitted in this demo.</p>
      </details>
      <section className="context-panel">
        <span className="eyebrow">UNDERSTAND THE CONTEXT</span>
        <h2>Take the question further.</h2>
        <p>
          Connect this {p.type} to a topic and consider the sources behind it.
        </p>
        <Link href={`/explore/${p.topic}`} className="text-link">
          Explore the topic →
        </Link>
        {p.topic === "free-will-qadr" && (
          <Link href="/ask?demo=free-will" className="text-link">
            Read the sourced demo comparison →
          </Link>
        )}
      </section>
      <section className="discussion-replies" id="replies">
        <h2>In conversation</h2>
        <p className="demo-note">
          Two illustrative replies · Publishing is unavailable in this read-only
          preview.
        </p>
        <div className="activity-row">
          <Byline id="mariam" detail="Demo reply · 1h ago" />
          <p>
            I’d like to know more about which sources would help us compare
            these accounts. A reading list would be a useful next step.
          </p>
        </div>
        <div className="activity-row">
          <Byline id="yusuf" detail="Demo reply · 45m ago" />
          <p>
            It helps me to separate the historical question from my own response
            to it. There is room to explore both carefully.
          </p>
        </div>
        <Link href="/community?tab=Discussions" className="text-link">
          More discussions →
        </Link>
      </section>
      {p.cause && (
        <section className="giving-strip">
          <span className="eyebrow">FROM UNDERSTANDING TO CARE</span>
          <h2>Explore ways to help.</h2>
          <p>
            Real organisations, external giving. This story is illustrative, not
            a fundraising claim.
          </p>
          <Link href={`/give?category=${p.cause}`} className="text-link">
            Find related causes →
          </Link>
        </section>
      )}
    </article>
  );
}
