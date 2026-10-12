import Link from "next/link";
import { SubjectCards } from "@/components/subject-cards";
import { TopicBrowser } from "@/components/topic-browser";
import { SearchField } from "@/components/discovery-rail";
export const metadata = { title: "Explore Islamic knowledge" };
export default function Explore() {
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">SUBJECT GUIDES</span>
        <h1>Explore Islamic knowledge.</h1>
        <p>
          Choose a subject for an introduction, key concepts, reliable sources
          and a reading path.
        </p>
      </header>
      <SearchField id="explore-search" />
      <SubjectCards />
      <section className="home-section">
        <h2>Understand unfamiliar words</h2>
        <p>Look up Arabic roots, contextual meanings and related readings.</p>
        <Link href="/glossary" className="text-link">
          Open the glossary →
        </Link>
      </section>
      <details className="reading-disclosure">
        <summary>Browse all topics</summary>
        <TopicBrowser />
      </details>
    </>
  );
}
