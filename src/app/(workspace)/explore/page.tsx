import Link from "next/link";
import { TopicBrowser } from "@/components/topic-browser";
import { Byline, SectionTitle } from "@/components/community-ui";
export const metadata = { title: "Explore" };
export default function Explore() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">EXPLORE TOPICS</span>
        <h1>Ideas lead to other ideas.</h1>
        <p>Find a starting point through the questions people are asking.</p>
      </div>
      <p className="demo-note">
        Discovery highlights and reader activity are illustrative.
      </p>
      <div className="discovery-lead">
        <section>
          <span className="eyebrow">POPULAR THIS WEEK · DEMO</span>
          <h2>
            <Link href="/explore/al-andalus">
              Al-Andalus, beyond the familiar story.
            </Link>
          </h2>
          <p>People, languages, and the places where knowledge travelled.</p>
          <Byline id="sara" detail="Curated a collection for curious readers" />
          <Link className="text-link" href="/collections/andalus">
            Explore the collection →
          </Link>
        </section>
        <aside>
          <span className="eyebrow">RECENTLY DISCUSSED</span>
          <h3>
            <Link href="/community/understanding-kasb">
              What do we mean by “acquisition”?
            </Link>
          </h3>
          <p>A conversation about translating theological ideas.</p>
          <hr />
          <span className="eyebrow">CURATED LEARNING PATHS</span>
          <Link href="/learn?view=lesson" className="text-link">
            Begin with Free Will &amp; Qadr →
          </Link>
        </aside>
      </div>
      <SectionTitle title="People are exploring" />
      <div className="topic-ribbon">
        <Link href="/explore/women-in-islam">
          <h3>Women in scholarship</h3>
          <span>From Mariam’s reading list →</span>
        </Link>
        <Link href="/explore/charity">
          <h3>The ethics of giving</h3>
          <span>From understanding to care →</span>
        </Link>
      </div>
      <SectionTitle title="Browse all topics" />
      <TopicBrowser />
    </>
  );
}
