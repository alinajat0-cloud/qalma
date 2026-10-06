"use client";
import Link from "next/link";
import { useDemoValue } from "./demo-actions";
export function HomeContinue() {
  const lesson = useDemoValue("lesson") === "done";
  const reviewed = useDemoValue("review") === "done";
  const progress = lesson ? 75 : 62;
  return (
    <div className="continue-today">
      <section className="continue-module">
        <span className="eyebrow">CONTINUE WHERE YOU LEFT OFF</span>
        <h2>Free Will &amp; Qadr</h2>
        <p>Divine decree, human agency, and the questions between them.</p>
        <div className="progress-meta">
          <span>{progress}% complete</span>
          <span>Demo learning path</span>
        </div>
        <progress
          value={progress}
          max="100"
          aria-label={`Demo learning progress: ${progress} percent`}
        />
        <Link className="button primary" href="/learn?view=lesson">
          Resume learning →
        </Link>
      </section>
      <aside className="today-module">
        <span className="eyebrow">TODAY</span>
        <h2>
          {reviewed ? (
            "Review complete"
          ) : (
            <>
              4 concepts
              <br />
              ready for review
            </>
          )}
        </h2>
        <Link className="text-link" href="/learn?view=review">
          {reviewed ? "Review again" : "2 minute review"} →
        </Link>
        <hr />
        <span className="eyebrow">A QUESTION TO SIT WITH</span>
        <p>What makes a disagreement worth understanding?</p>
      </aside>
    </div>
  );
}
