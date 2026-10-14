"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { askAgent } from "@/lib/agents/ask-agent";
import { setDemoValue, useDemoValue } from "./demo-actions";
import {
  createRecall,
  createTermRecall,
  parseRecall,
} from "@/lib/recall/engine";
import { termsIn } from "@/lib/learning/glossary";
import { briefs } from "@/lib/content/corpus";
import { TermText } from "./glossary";
type Answer = Awaited<ReturnType<typeof askAgent>> & {
  service: { live: boolean; notice: string };
};
const examples = [
  "What is the difference between Hajj and Umrah?",
  "What does the Qur’an say about female rights?",
  "Why are there four madhhabs?",
];
export function AskDemo({ initial = "" }: { initial?: string }) {
  const [q, setQ] = useState(initial),
    [submitted, setSubmitted] = useState(initial),
    [answer, setAnswer] = useState<Answer | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const storedRecall = useDemoValue("recall:v1");
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!submitted) return;
    const controller = new AbortController();
    let active = true;
    async function run() {
      setBusy(true);
      setMessage("");
      setAnswer(null);
      try {
        const r = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: submitted }),
          signal: controller.signal,
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (active) setAnswer(data);
      } catch (e) {
        if (active)
          setMessage(e instanceof Error ? e.message : "Please try again.");
      } finally {
        if (active) setBusy(false);
      }
    }
    void run();
    return () => {
      active = false;
      controller.abort();
    };
  }, [submitted, attempt]);
  function addLearning() {
    const matches = briefs.filter((b) =>
      answer?.deeperReadings.includes(`/briefs/${b.id}`),
    );
    const terms = termsIn(submitted).filter((term) =>
      term.sourceIds.some((id) =>
        answer?.citations.some((source) => source.id === id),
      ),
    );
    const questions = matches.length
      ? createRecall(matches[0])
      : terms.flatMap((term) => createTermRecall(term));
    if (!questions.length) {
      setMessage(
        "Save this answer now; a linked learning exercise is not available yet.",
      );
      return;
    }
    const current = parseRecall(storedRecall);
    const map = new Map(current.map((q) => [q.id, q]));
    questions.forEach((q) => {
      if (!map.has(q.id)) map.set(q.id, q);
    });
    setMessage(
      setDemoValue("recall:v1", JSON.stringify([...map.values()]))
        ? "Added to Learn."
        : "Your browser could not save this.",
    );
  }
  return (
    <div className="ask-workspace">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(q.trim());
          setAttempt((n) => n + 1);
        }}
      >
        <label className="sr-only" htmlFor="question">
          Your question
        </label>
        <textarea
          ref={input}
          id="question"
          rows={3}
          maxLength={1000}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask in your own words…"
        />
        <div className="ask-controls">
          <small>A clear answer, with sources to explore.</small>
          <button className="button primary" disabled={!q.trim() || busy}>
            {busy ? "Finding an answer…" : "Ask"}
          </button>
        </div>
      </form>
      {!submitted && (
        <div className="example-prompts">
          {examples.map((example) => (
            <button
              key={example}
              onClick={() => {
                setQ(example);
                setSubmitted(example);
              }}
            >
              {example}
            </button>
          ))}
        </div>
      )}
      <p role="status">{busy ? "Reading the relevant sources…" : message}</p>
      {answer && (
        <article className="demo-answer">
          <h2>{submitted}</h2>
          {answer.mode === "insufficient" ? (
            <p>
              There isn’t enough checked material here to answer this well yet.
              Try a more specific question.
            </p>
          ) : (
            <>
              <h3>Short answer</h3>
              <p>
                <TermText text={answer.claims[0]?.text ?? ""} />
              </p>
              {answer.claims.length > 1 && (
                <>
                  <h3>Key points</h3>
                  {answer.claims.slice(1).map((c, i) => (
                    <p key={i}>
                      <TermText text={c.text} />
                    </p>
                  ))}
                </>
              )}
              <h3>Relevant sources</h3>
              <div className="agent-source-grid">
                {answer.citations.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="agent-source-card"
                  >
                    <small>
                      {
                        {
                          PRIMARY: "Qur’an / Hadith",
                          TRADITIONAL: "Traditional scholarship",
                          ACADEMIC: "Academic scholarship",
                          CONTEMPORARY: "Contemporary research",
                          PUBLIC_DISCUSSION: "Discussion",
                        }[s.type]
                      }
                    </small>
                    <strong>{s.title}</strong>
                    <span>{s.perspective}</span>
                  </a>
                ))}
              </div>
              {answer.disagreements.length > 0 && (
                <>
                  <h3>Where views differ</h3>
                  {answer.disagreements.map((c, i) => (
                    <p key={i}>{c.text}</p>
                  ))}
                </>
              )}
              {answer.deeperReadings.length > 0 && (
                <>
                  <h3>Go deeper</h3>
                  {answer.deeperReadings.map((href) => (
                    <Link className="rail-collection" key={href} href={href}>
                      {briefs.find((b) => href === `/briefs/${b.id}`)?.title ??
                        "Related Qalma reading"}
                    </Link>
                  ))}
                </>
              )}
              <div className="button-row">
                <button
                  className="quiet-button"
                  onClick={() =>
                    setMessage(
                      setDemoValue(
                        `answer:${submitted}`,
                        JSON.stringify({
                          question: submitted,
                          claims: answer.claims.map((c) => c.text),
                          sources: answer.citations.map((s) => ({
                            title: s.title,
                            url: s.url,
                          })),
                          savedAt: new Date().toISOString(),
                        }),
                      )
                        ? "Answer saved in Library on this browser."
                        : "Your browser could not save this.",
                    )
                  }
                >
                  Save
                </button>
                <button
                  className="quiet-button"
                  onClick={() => {
                    setQ("");
                    input.current?.focus();
                  }}
                >
                  Ask follow-up
                </button>
                <button className="button secondary" onClick={addLearning}>
                  Add to learning
                </button>
              </div>
            </>
          )}
          <p className="privacy-note">{answer.service.notice}</p>
          <details className="reading-disclosure">
            <summary>About this answer</summary>
            <p>{answer.educationalNote}</p>
            {answer.uncertainties.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </details>
        </article>
      )}
    </div>
  );
}
