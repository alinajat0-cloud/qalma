"use client";
import { useState } from "react";
import Link from "next/link";
import { learningPaths, briefs } from "@/lib/content/corpus";
import { useLocalState, setDemoValue } from "./demo-actions";
function Path({ path }: { path: (typeof learningPaths)[number] }) {
  const state = useLocalState();
  const [index, setIndex] = useState(0),
    [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const completed = path.topics.filter(
    (s) => state[`lesson:${s}`] === "done",
  ).length;
  const b = briefs.find((b) => b.topic === path.topics[index])!;
  return (
    <section className="learning-path">
      <span className="eyebrow">SELF-PACED READING PATH</span>
      <h2>{path.title}</h2>
      <p>{path.description}</p>
      <div className="progress-meta">
        <span>
          {completed} of {path.topics.length} readings marked complete by you
        </span>
        <span>{Math.round((completed / path.topics.length) * 100)}%</span>
      </div>
      <progress
        value={completed}
        max={path.topics.length}
        aria-label={`${path.title} progress`}
      />
      <button className="quiet-button text-link" onClick={() => setOpen(!open)}>
        {open ? "Close path" : "Open path"} →
      </button>
      {open && (
        <div className="path-lesson">
          <div className="filter-row">
            {path.topics.map((s, i) => (
              <button
                key={s}
                aria-pressed={index === i}
                onClick={() => {
                  setIndex(i);
                }}
              >
                {i + 1}
                {state[`lesson:${s}`] === "done" ? " ✓" : ""}
              </button>
            ))}
          </div>
          <h3>{b.title}</h3>
          <p>{b.overview}</p>
          <Link className="text-link" href={`/briefs/${b.id}`}>
            Read the brief & inspect its sources →
          </Link>
          <div className="context-panel">
            <span className="eyebrow">RECALL</span>
            <h3>Read. Close the text. Reconstruct the idea.</h3>
            <p>
              At the end of the brief, mark the reading complete to test your
              understanding.
            </p>
            <Link className="text-link" href="/library">
              Open your Recall library →
            </Link>
          </div>
          <button
            className="button secondary"
            onClick={() =>
              setError(
                setDemoValue(
                  `lesson:${b.topic}`,
                  state[`lesson:${b.topic}`] === "done" ? "" : "done",
                )
                  ? ""
                  : "Browser storage is unavailable.",
              )
            }
          >
            {state[`lesson:${b.topic}`] === "done"
              ? "Mark as unread"
              : "Mark reading complete"}
          </button>
          <p role="status">{error}</p>
        </div>
      )}
    </section>
  );
}
export function LearnDemo() {
  return (
    <>
      <p className="demo-note">
        Your progress starts at zero and changes only when you mark a reading
        complete. These are guided reading paths, not accredited courses.
      </p>
      {learningPaths.map((p) => (
        <Path path={p} key={p.id} />
      ))}
    </>
  );
}
