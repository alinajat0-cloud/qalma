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
          <Link href="/community">Community</Link>
          <Link href="/pricing">Membership</Link>
        </nav>
        <Link href="/login" className="button small secondary">
          Sign in <ArrowUpRight size={15} />
        </Link>
      </header>
      <main id="main">
        <section className="landing-hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="small-line" /> A HOME FOR CURIOUS MINDS
            </span>
            <h1>
              Islamic knowledge,
              <br />
              <em>through people and sources.</em>
            </h1>
            <p>
              Follow a question beyond its first answer. Explore the sources,
              understand the perspectives, and make space for deeper learning.
            </p>
            <div className="button-row">
              <Link href="/home" className="button primary">
                Explore Qalma
              </Link>
              <Link href="/ask" className="button secondary">
                Ask a question
              </Link>
            </div>
            <div className="hero-footnote">
              <span>Qur’an & hadith</span>
              <span>Ideas & history</span>
              <span>Learning & discussion</span>
            </div>
          </div>
          <div
            className="knowledge-composition"
            aria-label="Sources, interpretation and discussion are connected but distinct"
          >
            <div className="composition-top">
              <span>THE KNOWLEDGE NOTEBOOK</span>
              <span>01 / Q</span>
            </div>
            <div className="composition-question">
              <small>ONE QUESTION. MANY CONNECTIONS.</small>
              <h2>
                What does it mean
                <br />
                to <em>understand?</em>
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
                  <span className="eyebrow">KEEP THE QUESTION OPEN</span>
                  <h3>Reflection & discussion</h3>
                  <p>Learning · Community · Your notes</p>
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
            Knowledge deserves more
            <br className="mobile-break" /> than an answer.
          </p>
          <span className="muted">
            It deserves a source, a context, and room to think.
          </span>
        </section>
        <section className="landing-community">
          <span className="eyebrow">FOLLOW THE SOURCES</span>
          <h2>Knowledge is better shared.</h2>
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
          <Link href="/community" className="button secondary">
            Explore the community →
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
            A considered space.
            <br />
            <em>Built one layer at a time.</em>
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
        <span>A place for knowledge, with context.</span>
        <Link href="/about">About this preview</Link>
      </footer>
    </div>
  );
}
