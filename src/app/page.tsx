export const dynamic = "force-dynamic";
import Link from "next/link";
import { briefs, readingPaths } from "@/lib/content/corpus";
import { EditorialCard, CollectionCard } from "@/components/editorial-ui";
import { Brand } from "@/components/brand";
import { BookOpen, Feather, Layers, Check, ArrowUpRight } from "lucide-react";
import { getViewer } from "@/lib/auth/session";
import { redirect } from "next/navigation";
export default async function Landing() {
  const viewer = await getViewer();
  if (viewer.user) redirect("/home");
  return (
    <div className="landing">
      <header className="public-header">
        <Brand />
        <nav aria-label="Public navigation">
          <Link href="/explore">Explore</Link>
          <Link href="/learn">Learn</Link>
          <Link href="/give">Give</Link>
        </nav>
        <Link href="/login" className="button small secondary">
          Sign in <ArrowUpRight size={15} />
        </Link>
      </header>
      <main id="main">
        <section className="landing-hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="small-line" /> ISLAMIC LEARNING & RESEARCH
            </span>
            <h1>
              Learn Islam clearly.
              <br />
              <em>Remember what you learn.</em>
            </h1>
            <p>
              Ask questions, explore Qur’an, hadith, theology, history and more
              through trusted sources and scholarship — then use active recall
              to make the knowledge stick.
            </p>
            <div className="button-row">
              <Link href="/ask" className="button primary">
                Ask a question
              </Link>
              <Link href="/explore" className="button secondary">
                Explore Qalma
              </Link>
            </div>
            <div className="hero-footnote">
              <span>Qur’an & hadith</span>
              <span>Ideas & history</span>
              <span>Learning & recall</span>
            </div>
          </div>
          <div
            className="knowledge-composition"
            aria-label="Sources, interpretation and discussion are connected but distinct"
          >
            <div className="composition-top">
              <span>HOW QALMA WORKS</span>
              <span>01 / Q</span>
            </div>
            <div className="composition-question">
              <small>ASK → UNDERSTAND → REMEMBER</small>
              <h2>
                Ask a question,
                <br />
                then <em>build understanding.</em>
              </h2>
            </div>
            <div className="evidence-lines">
              <div>
                <span className="evidence-index">01</span>
                <div>
                  <span className="eyebrow">RETURN TO THE SOURCE</span>
                  <h3>Text & transmission</h3>
                  <p>Qur’an · Hadith</p>
                </div>
                <BookOpen size={23} />
              </div>
              <div>
                <span className="evidence-index">02</span>
                <div>
                  <span className="eyebrow">CONSIDER THE CONTEXT</span>
                  <h3>Scholarship & interpretation</h3>
                  <p>Tafsir · Schools of thought · History</p>
                </div>
                <Layers size={23} />
              </div>
              <div>
                <span className="evidence-index">03</span>
                <div>
                  <span className="eyebrow">REMEMBER WHAT YOU LEARN</span>
                  <h3>Recall & review</h3>
                  <p>Your readings · Your notes · Your recall</p>
                </div>
                <Feather size={23} />
              </div>
            </div>
            <div className="composition-bottom">
              <Check size={14} /> Distinct perspectives. Visible sources.
            </div>
          </div>
        </section>
        <section className="principle-strip">
          <span className="eyebrow">OUR STARTING POINT</span>
          <p>
            Read the evidence.
            <br className="mobile-break" /> Test your understanding.
          </p>
          <span className="muted">
            Save what matters and return to it over time.
          </span>
        </section>
        <section className="landing-community">
          <span className="eyebrow">FOLLOW THE SOURCES</span>
          <h2>Start with a source-linked brief.</h2>
          <p>
            Read real scholarship, compare perspectives, and bring a question of
            your own.
          </p>
          <p className="demo-note">
            Source-linked editorial preview · Specialist review pending
          </p>
          <div className="editorial-columns">
            <div>
              <EditorialCard brief={briefs[0]} />
              <EditorialCard brief={briefs[1]} />
            </div>
            <CollectionCard collection={readingPaths[2]} />
          </div>
          <Link href="/explore" className="button secondary">
            Explore by subject →
          </Link>
        </section>
        <section className="compact-learning landing-learning">
          <span className="eyebrow">A LITTLE LEARNING, AT YOUR PACE</span>
          <h2>Free Will &amp; Qadr</h2>
          <p>Read a perspective. Recall an idea. Return when you’re ready.</p>
          <Link href="/learn?view=lesson" className="text-link">
            Try a sample lesson →
          </Link>
        </section>
        <section className="landing-closing">
          <span className="eyebrow">EXPLORE THE PREVIEW</span>
          <h2>
            A private place to learn.
            <br />
            <em>Your notes. Your learning.</em>
          </h2>
          <p>
            Explore connected topics, inspect credible sources, and keep
            something worth returning to.
          </p>
          <Link href="/home" className="button secondary">
            Explore Qalma
          </Link>
        </section>
      </main>
      <footer className="public-footer">
        <Brand />
        <span>Islamic learning and research.</span>
        <Link href="/about">About this preview</Link>
      </footer>
    </div>
  );
}
