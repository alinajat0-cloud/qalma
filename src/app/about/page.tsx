import { Brand } from "@/components/brand";
import Link from "next/link";
import { SourceBadge } from "@/components/source-card";
export const metadata = { title: "Our approach" };
export default function About() {
  return (
    <main id="main" className="article-page">
      <Brand />
      <h1>Knowledge, with context.</h1>
      <p>
        Qalma brings together the tools to explore, understand, preserve, and
        discuss Islamic knowledge.
      </p>
      <h2>Show where the answer comes from.</h2>
      <p>
        Primary text, interpretation, historical analysis, and personal opinion
        serve different purposes. We make those distinctions visible; a source
        category is not a score for truth.
      </p>
      <div className="source-key">
        <SourceBadge type="QURAN" />
        <SourceBadge type="TAFSIR" />
        <SourceBadge type="ACADEMIC" />
        <SourceBadge type="COMMUNITY" />
      </div>
      <h2>Leave room for disagreement.</h2>
      <p>
        When traditions or scholars differ, the platform should identify the
        positions and their contexts. It should never present a contested
        interpretation as universal consensus.
      </p>
      <h2>Honest about what is known.</h2>
      <p>
        Unverified text and invented citations have no place here. Where
        evidence is missing, we say so. Complex personal rulings may need the
        guidance of a qualified scholar.
      </p>
      <h2>About this preview</h2>
      <p>
        This is a source-linked editorial preview. Original Qalma reading maps
        connect real sources and explicitly labelled perspectives. Specialist
        review is pending. No invented community activity is shown. Saves,
        follows, notes and learning progress stay in your browser. Ask retrieves
        with an on-device sentence embedding model and a local concept fallback.
        Answers remain based on curated editorial summaries. Recall uses
        passage-based questions and local feedback, with no generative evaluator
        connected. Publishing and payments are disabled.
      </p>
      <p>
        Topic records in this preview are development examples. No scripture or
        hadith text has been generated.
      </p>
      <Link className="button primary" href="/home">
        Explore Qalma
      </Link>
    </main>
  );
}
