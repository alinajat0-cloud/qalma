import Link from "next/link";
import { HomeContinue } from "@/components/home-continue";
import { posts, collections } from "@/lib/demo";
import {
  PostCard,
  Byline,
  SectionTitle,
  CollectionCard,
} from "@/components/community-ui";
import { DemoNote } from "@/components/demo-actions";
export const metadata = { title: "Home" };
export default function Home() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">YOUR DAILY QALMA</span>
        <h1>Good to have you here, Ali.</h1>
        <p>A few ideas, familiar voices, and something worth coming back to.</p>
      </div>
      <DemoNote />
      <HomeContinue />
      <div className="editorial-columns">
        <div>
          <SectionTitle title="From your community" href="/community" />
          <PostCard post={posts[0]} />
          <div className="activity-row">
            <Byline id="yusuf" detail="Added to a public collection · 3h ago" />
            <p>
              <Link href="/collections/philosophy">
                A beginner’s guide to Islamic philosophy
              </Link>
            </p>
          </div>
          <SectionTitle title="Popular discussion" />
          <PostCard post={posts[2]} featured />
        </div>
        <aside className="reader-aside">
          <SectionTitle title="People to read" />
          <Byline id="mariam" detail="History, with people in view" />
          <p>
            Explore writing and collections from a few of the community’s demo
            readers.
          </p>
          <Link href="/community?tab=Following" className="text-link">
            Find your people →
          </Link>
          <CollectionCard collection={collections[2]} />
        </aside>
      </div>
      <SectionTitle
        title="Lives behind the ideas"
        href="/community?tab=Stories"
      />
      <PostCard post={posts[3]} featured />
      <SectionTitle title="Explore a little further" href="/explore" />
      <div className="topic-ribbon">
        <Link href="/explore/al-andalus">
          <small>HISTORY</small>
          <h3>Al-Andalus</h3>
          <span>Popular with history readers →</span>
        </Link>
        <Link href="/explore/hadith-preservation">
          <small>HADITH</small>
          <h3>The preservation of hadith</h3>
          <span>Explore text &amp; transmission →</span>
        </Link>
      </div>
      <section className="giving-strip">
        <span className="eyebrow">JUMU’AH GIVING</span>
        <h2>A little care, beyond the page.</h2>
        <p>
          Explore education and relief with Islamic Relief UK. Donations go
          directly to the organisation.
        </p>
        <div className="button-row">
          <Link href="/give" className="text-link">
            Learn more →
          </Link>
          <a
            href="https://www.islamic-relief.org.uk/giving/"
            className="text-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Donate externally ↗
          </a>
        </div>
      </section>
      <SectionTitle title="New essays" href="/community?tab=Essays" />
      <div className="essay-pair">
        {posts
          .filter((p) => p.type === "essay")
          .map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
      </div>
    </>
  );
}
