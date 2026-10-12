"use client";
import { useState } from "react";
import Link from "next/link";
import { subjects } from "@/lib/learning/subjects";
import { briefs, readingPaths } from "@/lib/content/corpus";
import { DemoToggle, setDemoValue } from "./demo-actions";
export function Onboarding() {
  const [selected, setSelected] = useState<string[]>([]),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const chosen = subjects.filter((s) => selected.includes(s.slug));
  const topics = chosen.flatMap((s) => s.topics);
  const eligible = briefs.filter((b) => b.type !== "From the Wider Discussion");
  const readings = [
    ...eligible.filter((b) => topics.includes(b.topic)),
    ...eligible.filter((b) => !topics.includes(b.topic)),
  ].slice(0, 3);
  const recommended = [
    ...chosen,
    ...subjects.filter((s) => !selected.includes(s.slug)),
  ].slice(0, 3);
  const path =
    readingPaths.find((p) => p.topics.some((t) => topics.includes(t))) ??
    readingPaths[0];
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">GET STARTED</span>
        <h1>What would you like to learn?</h1>
        <p>
          Choose a few interests. Your choices stay private and can be changed
          later.
        </p>
      </header>
      <div className="filter-row">
        {subjects.map((s) => (
          <button
            aria-pressed={selected.includes(s.slug)}
            key={s.slug}
            onClick={() => {
              setSelected(
                selected.includes(s.slug)
                  ? selected.filter((id) => id !== s.slug)
                  : [...selected, s.slug],
              );
              setReady(false);
            }}
          >
            {s.title}
          </button>
        ))}
      </div>
      <button
        className="button primary"
        disabled={!selected.length}
        onClick={() => {
          if (
            setDemoValue("learning-interests", JSON.stringify(selected)) &&
            setDemoValue("onboarding", "done")
          )
            setReady(true);
          else setError("Browser storage unavailable.");
        }}
      >
        Show my starting points →
      </button>
      <p role="status">{error}</p>
      {ready && (
        <>
          <section className="home-section">
            <h2>Three subjects to start with</h2>
            {recommended.map((s) => (
              <Link
                className="rail-collection"
                href={`/subjects/${s.slug}`}
                key={s.slug}
              >
                {s.title} →
              </Link>
            ))}
          </section>
          <section className="home-section">
            <h2>Save your first article</h2>
            {readings.map((b) => (
              <article className="library-row" key={b.id}>
                <Link href={`/briefs/${b.id}`}>{b.title} →</Link>
                <DemoToggle id={`brief-${b.id}`} />
              </article>
            ))}
          </section>
          <section className="home-section">
            <h2>One learning path</h2>
            <Link className="text-link" href={`/collections/${path.id}`}>
              {path.title} →
            </Link>
          </section>
          <section className="context-panel">
            <h2>Things I want to understand</h2>
            <p>
              Your default private collection is ready. Add readings using “Add
              to collection”.
            </p>
            <Link className="text-link" href="/collections/understand">
              Open collection →
            </Link>
          </section>
          <Link className="button secondary" href="/home">
            Go to Home →
          </Link>
        </>
      )}
    </>
  );
}
