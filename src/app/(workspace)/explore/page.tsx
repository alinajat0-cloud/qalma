import Link from "next/link";
import { TopicBrowser } from "@/components/topic-browser";
import { SearchField } from "@/components/discovery-rail";
export const metadata = { title: "Explore" };
export default function Explore() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">EXPLORE THE KNOWLEDGE WORLD</span>
        <h1>Ideas lead to other ideas.</h1>
        <p>
          Begin with a question. Follow the sources. Find another perspective.
        </p>
      </div>
      <SearchField id="explore-search" />
      <div className="discovery-lead">
        <section>
          <span className="eyebrow">START HERE · QALMA BRIEF</span>
          <h2>
            <Link href="/briefs/free-will-qadr">
              Did Muslims believe in free will?
            </Link>
          </h2>
          <p>Agency, responsibility, and more than two approaches.</p>
          <Link className="text-link" href="/briefs/free-will-qadr">
            Read the source-backed brief →
          </Link>
        </section>
        <aside>
          <span className="eyebrow">RESEARCH SPOTLIGHT</span>
          <h3>
            <Link href="/briefs/women-in-islam">
              The women who taught Islamic knowledge
            </Link>
          </h3>
          <p>Biographies, teaching networks, and institutional records.</p>
          <hr />
          <Link href="/collections" className="text-link">
            Explore 12 reading paths →
          </Link>
        </aside>
      </div>
      <TopicBrowser />
    </>
  );
}
