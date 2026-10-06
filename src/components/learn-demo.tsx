"use client";
import { useState } from "react";
import Link from "next/link";
import { useDemoValue, setDemoValue } from "./demo-actions";
const cards = [
  [
    "What should a source reference help you do?",
    "Find the original text, identify the edition or translation, and check the context.",
  ],
  [
    "Is an interpretation the same as a primary text?",
    "No. An interpretation explains or argues about a text; the distinction should remain visible.",
  ],
  [
    "Why compare named authors?",
    "Schools are not uniform. Named authors and works make differences easier to investigate.",
  ],
  [
    "What should you do when evidence is missing?",
    "Keep the uncertainty visible rather than fill it with an invented quotation or citation.",
  ],
];
export function LearnDemo({ initial = "dashboard" }: { initial?: string }) {
  const [view, setView] = useState(initial);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [complete, setComplete] = useState(false);
  const reviewed = useDemoValue("review") === "done";
  const lesson = useDemoValue("lesson") === "done";
  return (
    <>
      {view === "review" ? (
        <section className="review-panel">
          <button
            className="text-link quiet-button"
            onClick={() => setView("dashboard")}
          >
            ← Learning dashboard
          </button>
          <span className="eyebrow">SOURCE LITERACY · DEMO REVIEW</span>
          {complete ? (
            <>
              <h2>A little clearer than before.</h2>
              <p>
                You reviewed four concepts. This progress is stored only in this
                browser.
              </p>
              <button
                className="button primary"
                onClick={() => setView("dashboard")}
              >
                Back to learning
              </button>
            </>
          ) : (
            <>
              <small>Concept {index + 1} of 4</small>
              <h2>{cards[index][0]}</h2>
              {revealed ? (
                <>
                  <p>{cards[index][1]}</p>
                  <button
                    className="button primary"
                    onClick={() => {
                      if (index === 3) {
                        setComplete(true);
                        setDemoValue("review", "done");
                      } else {
                        setIndex(index + 1);
                        setRevealed(false);
                      }
                    }}
                  >
                    {index === 3 ? "Finish review" : "Next concept"} →
                  </button>
                </>
              ) : (
                <button
                  className="button secondary"
                  onClick={() => setRevealed(true)}
                >
                  Reveal explanation
                </button>
              )}
            </>
          )}
        </section>
      ) : view === "lesson" ? (
        <article className="reading-column">
          <button
            className="quiet-button text-link"
            onClick={() => setView("dashboard")}
          >
            ← Learning dashboard
          </button>
          <span className="eyebrow">FREE WILL &amp; QADR · SAMPLE LESSON</span>
          <h2>Separate the question from the answer.</h2>
          <p>
            Before comparing accounts of human agency, write down the question
            each author is addressing. Is it about causation, responsibility,
            divine power, or the relationship between them?
          </p>
          <p>
            These questions overlap, but they are not interchangeable. A careful
            reading makes the distinctions explicit.
          </p>
          <Link href="/ask?demo=free-will" className="text-link">
            Read the sourced comparison →
          </Link>
          <hr />
          <h3>Pause and recall</h3>
          <p>
            What would you look for in a primary text before summarising its
            view?
          </p>
          <button
            className="button primary"
            onClick={() => {
              setDemoValue("lesson", "done");
              setView("dashboard");
            }}
          >
            Mark sample lesson complete →
          </button>
        </article>
      ) : (
        <>
          <div className="continue-today">
            <section className="continue-module">
              <span className="eyebrow">CONTINUE LEARNING</span>
              <h2>Free Will &amp; Qadr</h2>
              <p>Next: understanding the questions behind the debate.</p>
              <div className="progress-meta">
                <span>{lesson ? "75" : "62"}% complete · demo</span>
                <span>Self-paced</span>
              </div>
              <progress
                max="100"
                value={lesson ? 75 : 62}
                aria-label="Demo course progress"
              />
              <button
                className="button primary"
                onClick={() => setView("lesson")}
              >
                Continue →
              </button>
            </section>
            <aside className="today-module">
              <span className="eyebrow">REVIEW DUE</span>
              <h2>{reviewed ? "Review complete" : "4 concepts ready"}</h2>
              <p>
                {reviewed
                  ? "You have revisited today’s demo concepts."
                  : "A few minutes to return to what you have learned."}
              </p>
              <button
                className="quiet-button text-link"
                onClick={() => {
                  setIndex(0);
                  setComplete(false);
                  setRevealed(false);
                  setView("review");
                }}
              >
                {reviewed ? "Review again" : "2 minute review"} →
              </button>
            </aside>
          </div>
          <section className="learning-history">
            <h2>Recently studied</h2>
            {[
              ["Al-Andalus", "al-andalus"],
              ["Hadith preservation", "hadith-preservation"],
              ["Riba & financial ethics", "islamic-finance"],
            ].map(([label, slug]) => (
              <Link
                href={`/explore/${slug}`}
                key={slug}
                className="collection-item"
              >
                <h3>{label}</h3>
                <span>Revisit topic →</span>
              </Link>
            ))}
          </section>
          <section className="learning-rhythm">
            <span className="eyebrow">YOUR PROGRESS · ILLUSTRATIVE</span>
            <h2>A rhythm of returning.</h2>
            <p>7 days of study · 3 topics explored · No rush to finish.</p>
            <div className="rhythm-dots" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <span key={n} />
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
