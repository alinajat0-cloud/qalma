"use client";
import Link from "next/link";
import { briefs } from "@/lib/content/corpus";
import { useLocalState } from "./demo-actions";
import { RecallDashboard } from "./recall";
export function LearningDashboard() {
  const state = useLocalState();
  const opened = briefs.filter(
    (b) =>
      state[`reading:${b.id}`] === "opened" &&
      state[`lesson:${b.topic}`] !== "done",
  );
  const completed = briefs.filter(
    (b) =>
      state[`lesson:${b.topic}`] === "done" &&
      b.type !== "From the Wider Discussion",
  );
  return (
    <>
      <section className="home-section">
        <h2>Ready to review</h2>
        <RecallDashboard />
      </section>
      <section className="home-section">
        <h2>Reading in progress</h2>
        {opened.length ? (
          opened.map((b) => (
            <Link
              className="rail-collection"
              key={b.id}
              href={`/briefs/${b.id}`}
            >
              {b.title} →
            </Link>
          ))
        ) : (
          <p>
            No readings in progress yet.{" "}
            <Link className="text-link" href="/explore">
              Choose a subject →
            </Link>
          </p>
        )}
      </section>
      <details className="reading-disclosure">
        <summary>Completed readings · {completed.length}</summary>
        {completed.map((b) => (
          <Link className="rail-collection" key={b.id} href={`/briefs/${b.id}`}>
            {b.title} →
          </Link>
        ))}
        {!completed.length && (
          <p>
            Mark a reading complete at the end of an article. Progress is
            private to this browser.
          </p>
        )}
      </details>
    </>
  );
}
export function ContinueLearning() {
  const state = useLocalState();
  const opened = briefs.find(
    (b) =>
      state[`reading:${b.id}`] === "opened" &&
      state[`lesson:${b.topic}`] !== "done",
  );
  return (
    <section className="continue-panel">
      <div>
        <span className="eyebrow">CONTINUE LEARNING</span>
        <h2>{opened ? opened.title : "Start with one reading."}</h2>
        <p>
          {opened
            ? "Return to your reading, then test what you remember."
            : "Choose a brief, save it and create your first recall question."}
        </p>
      </div>
      <Link
        className="button secondary small"
        href={opened ? `/briefs/${opened.id}` : "/learn"}
      >
        {opened ? "Continue reading" : "Open Learn"} →
      </Link>
    </section>
  );
}
