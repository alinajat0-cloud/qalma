import Link from "next/link";
import { DailyFeature } from "./daily-feature";
import { SubjectCards } from "./subject-cards";
import { ContinueLearning } from "./learning-dashboard";
import { EditorialCard } from "./editorial-ui";
import { briefs } from "@/lib/content/corpus";
import { DiscoveryRail } from "./discovery-rail";
export function LearningHome({ date }: { date: string }) {
  return (
    <div className="feed-layout">
      <div>
        <header className="learning-hero">
          <span className="eyebrow">ISLAMIC LEARNING & RESEARCH</span>
          <h1>
            Learn Islam clearly.
            <br />
            Remember what you learn.
          </h1>
          <p>
            Ask questions, explore Qur’an, hadith, theology, history and more
            through trusted sources and scholarship — then use active recall to
            make the knowledge stick.
          </p>
          <div className="button-row">
            <Link href="/ask" className="button primary">
              Ask a question
            </Link>
            <Link href="/explore" className="button secondary">
              Explore a subject
            </Link>
            <Link href="/learn" className="text-link">
              Continue learning →
            </Link>
          </div>
          <Link href="/onboarding" className="onboarding-link">
            New here? Choose what you want to learn →
          </Link>
        </header>
        <DailyFeature date={date} />
        <section className="home-section">
          <div className="section-heading">
            <h2>Explore Islamic knowledge</h2>
            <Link href="/explore" className="text-link">
              All subjects →
            </Link>
          </div>
          <SubjectCards compact />
        </section>
        <ContinueLearning />
        <section className="home-section">
          <h2>Featured reading</h2>
          {[
            briefs.find((b) => b.id === "hadith-preservation")!,
            briefs.find((b) => b.id === "women-rights")!,
          ].map((b) => (
            <EditorialCard key={b.id} brief={b} featured />
          ))}
        </section>
        <section className="context-panel">
          <h2>Understand an issue. Find a way to help.</h2>
          <p>
            Read humanitarian context and inspect an official appeal before
            deciding whether to donate.
          </p>
          <Link href="/subjects/humanitarian" className="text-link">
            Explore humanitarian issues →
          </Link>
        </section>
        <details className="reading-disclosure">
          <summary>More reading & external discussion</summary>
          <EditorialCard brief={briefs.find((b) => b.id === "wider-qadr")!} />
          <Link className="text-link" href="/community">
            Open secondary discussion space →
          </Link>
        </details>
      </div>
      <DiscoveryRail />
    </div>
  );
}
