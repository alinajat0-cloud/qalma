"use client";
import Link from "next/link";
import { useLocalState } from "./demo-actions";
import { RecallDashboard } from "./recall";
import { learningProgress } from "@/lib/learning/progress";
import { topics } from "@/lib/content/corpus";
export function LearningDashboard() {
  const state = useLocalState(),
    p = learningProgress(state),
    reading = p.active[0];
  return (
    <div className="learn-workflow">
      <section className="learn-next">
        <span className="eyebrow">READY TO REVIEW</span>
        <RecallDashboard compact />
      </section>
      <section className="learn-reading">
        <span className="eyebrow">CONTINUE READING</span>
        <h2>{reading?.title ?? "Choose something you want to understand."}</h2>
        <p>
          {reading
            ? "Pick up where you left off. When you finish, save one idea to remember."
            : "Start with a reading. Highlight an idea, choose Remember, then come back to review it."}
        </p>
        <Link
          className="button secondary"
          href={reading ? `/briefs/${reading.id}` : "/explore"}
        >
          {reading ? "Continue reading" : "Find a reading"}
        </Link>
      </section>
      <section className="learn-today">
        <h2>Today, keep it simple.</h2>
        <p>
          {p.questions.length
            ? "Review when an idea is due, or pick up your reading."
            : "One reading. One idea worth remembering."}
        </p>
        <small>Go at your own pace.</small>
      </section>
      <section className="learn-progress">
        <h2>Your learning</h2>
        <dl>
          <div>
            <dt>Readings started</dt>
            <dd>{p.started.length}</dd>
          </div>
          <div>
            <dt>Recall items</dt>
            <dd>{p.questions.length}</dd>
          </div>
          <div>
            <dt>Readings completed</dt>
            <dd>{p.completed.length}</dd>
          </div>
          <div>
            <dt>Reviews completed</dt>
            <dd>{p.reviews}</dd>
          </div>
          <div>
            <dt>Highlights saved</dt>
            <dd>{p.highlights}</dd>
          </div>
          <div>
            <dt>Topics studied</dt>
            <dd>{p.topics}</dd>
          </div>
        </dl>
      </section>
      {p.questions.some((q) => q.reviews > 0) && (
        <section>
          <h2>Recently practised</h2>
          <div className="button-row">
            {[
              ...new Set(
                p.questions.filter((q) => q.reviews > 0).map((q) => q.topic),
              ),
            ]
              .slice(-5)
              .map((topic) => (
                <Link
                  className="learning-chip"
                  key={topic}
                  href={`/explore/${topic}`}
                >
                  {topics.find((t) => t.slug === topic)?.title ?? topic}
                </Link>
              ))}
          </div>
        </section>
      )}
      <p className="privacy-note">
        Your learning is private and saved in this browser. Counts reflect your
        saved activity; they don’t measure faith or guarantee retention.
      </p>
    </div>
  );
}
export function ContinueLearning() {
  const p = learningProgress(useLocalState());
  const reading = p.active[0];
  return (
    <section className="continue-panel">
      <div>
        <span className="eyebrow">CONTINUE LEARNING</span>
        <h2>{reading?.title ?? "Start with one reading."}</h2>
      </div>
      <Link
        className="button secondary"
        href={reading ? `/briefs/${reading.id}` : "/learn"}
      >
        {reading ? "Continue reading" : "Open Learn"}
      </Link>
    </section>
  );
}
