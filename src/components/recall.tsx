"use client";
import { findTerm, termsIn } from "@/lib/learning/glossary";
import { TermDetails } from "./glossary";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { briefs, topics } from "@/lib/content/corpus";
import type { Brief } from "@/lib/content/types";
import {
  createRecall,
  createTermRecall,
  parseRecall,
  recallFeedback,
  scheduleRecall,
  type RecallQuestion,
  type Rating,
} from "@/lib/recall/engine";
import { track } from "@/lib/privacy/analytics";
import { setDemoValue, useDemoValue } from "./demo-actions";
const KEY = "recall:v1";
function saveQuestions(existing: RecallQuestion[], added: RecallQuestion[]) {
  const map = new Map(existing.map((q) => [q.id, q]));
  added.forEach((q) => {
    if (!map.has(q.id)) map.set(q.id, q);
  });
  return setDemoValue(KEY, JSON.stringify([...map.values()]));
}
type Recognition = {
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult:
    | ((event: {
        results: { [key: number]: { [key: number]: { transcript: string } } };
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
function SpeechInput({ onText }: { onText: (text: string) => void }) {
  const [listening, setListening] = useState(false),
    [message, setMessage] = useState("");
  const recognition = useRef<Recognition | null>(null);
  useEffect(() => () => recognition.current?.stop(), []);
  function start() {
    const scope = window as unknown as {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const API = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
    if (!API) {
      setMessage(
        "Speech input is not supported here. Please type your answer.",
      );
      return;
    }
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const r = new API();
    recognition.current = r;
    r.lang = "en-GB";
    r.interimResults = false;
    r.onresult = (e) => onText(e.results[0][0].transcript);
    r.onerror = () => {
      setListening(false);
      setMessage(
        "Microphone unavailable or permission denied. You can still type.",
      );
    };
    r.onend = () => setListening(false);
    try {
      r.start();
      setListening(true);
      setMessage(
        "Listening. Your browser’s speech service may process audio remotely.",
      );
    } catch {
      setMessage("Speech could not start. Please type instead.");
    }
  }
  return (
    <>
      <button type="button" className="quiet-button" onClick={start}>
        {listening ? "Stop microphone" : "Use microphone"}
      </button>
      <small role="status">
        {message ||
          "Optional: your browser may send audio to its speech service."}
      </small>
    </>
  );
}
export function RecallSession({
  questions,
  onClose,
}: {
  questions: RecallQuestion[];
  onClose: () => void;
}) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, []);
  const stored = parseRecall(useDemoValue(KEY));
  const [index, setIndex] = useState(0),
    [answer, setAnswer] = useState(""),
    [checked, setChecked] = useState(false),
    [unknown, setUnknown] = useState(false),
    [error, setError] = useState("");
  const q = questions[index];
  if (!q)
    return (
      <section className="recall-panel">
        <h3>Review complete.</h3>
        <p>Your next review dates are in Library → Recall.</p>
        <button className="button secondary" onClick={onClose}>
          Done
        </button>
      </section>
    );
  const feedback = checked ? recallFeedback(q, answer, unknown) : null;
  function rate(rating: Rating) {
    const current = stored.find((s) => s.id === q.id) ?? q;
    const updated = scheduleRecall(current, rating);
    const rest = stored.filter((s) => s.id !== q.id);
    if (!setDemoValue(KEY, JSON.stringify([...rest, updated]))) {
      setError("Storage unavailable. Your review has not been saved.");
      return;
    }
    track("recall_reviewed");
    setIndex(index + 1);
    setAnswer("");
    setChecked(false);
    setUnknown(false);
    setError("");
  }
  return (
    <section ref={panel} className="recall-panel" aria-label="Recall exercise">
      <div className="dialog-top">
        <span className="eyebrow">
          {q.kind} · {index + 1} / {questions.length}
        </span>
        <button className="quiet-button" onClick={onClose}>
          Close review
        </button>
      </div>
      <h3>{q.prompt}</h3>
      {!checked ? (
        <>
          <label>
            Your answer from memory
            <textarea
              rows={4}
              value={answer}
              maxLength={4000}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </label>
          <SpeechInput
            onText={(text) =>
              setAnswer((previous) => `${previous} ${text}`.trim())
            }
          />
          <div className="button-row">
            <button
              className="button primary"
              disabled={!answer.trim()}
              onClick={() => {
                track("recall_answered");
                setChecked(true);
              }}
            >
              Check answer
            </button>
            <button
              className="quiet-button"
              onClick={() => {
                track("recall_answered");
                setUnknown(true);
                setChecked(true);
              }}
            >
              I don’t know
            </button>
          </div>
        </>
      ) : (
        feedback && (
          <div className="recall-feedback">
            <h4>What you got right</h4>
            <p>{feedback.right}</p>
            <h4>What to check for missing ideas</h4>
            <p>{feedback.missed}</p>
            <h4>What could be more precise</h4>
            <p>{feedback.precise}</p>
            <h4>Grounded reference answer</h4>
            <blockquote>{feedback.model}</blockquote>
            <div className="citation-links">
              {feedback.sources.map((s) => (
                <Link key={s.id} href={`/sources/${s.id}`}>
                  {s.author} · {s.title} ↗
                </Link>
              ))}
            </div>
            <p>
              Compare meaning and qualifications, then choose how soon to
              return.
            </p>
            <div className="filter-row">
              {(["Review again", "Almost", "Got it", "Easy"] as Rating[]).map(
                (r) => (
                  <button key={r} onClick={() => rate(r)}>
                    {r} ·{" "}
                    {
                      scheduleRecall(stored.find((s) => s.id === q.id) ?? q, r)
                        .interval
                    }
                    d
                  </button>
                ),
              )}
            </div>
          </div>
        )
      )}
      <p className="demo-note">
        Local passage-based questions and word-overlap feedback; no AI evaluator
        is connected. Use your judgement when reviewing. The spacing schedule is
        adjustable practice, not a claim of an optimal interval.
      </p>
      <p role="status">{error}</p>
    </section>
  );
}
export function ReadingRecall({
  brief,
  children,
}: {
  brief: Brief;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setDemoValue(`reading:${brief.id}`, "opened");
  }, [brief.id]);
  const stored = parseRecall(useDemoValue(KEY));
  const complete = useDemoValue(`lesson:${brief.topic}`);
  const [highlight, setHighlight] = useState(""),
    [note, setNote] = useState(""),
    [showNote, setShowNote] = useState(false),
    [explain, setExplain] = useState(false),
    [status, setStatus] = useState(""),
    [session, setSession] = useState<RecallQuestion[] | null>(null);
  function select() {
    const selection = window.getSelection();
    const text = selection?.toString().trim() ?? "";
    if (
      selection?.anchorNode &&
      root.current?.contains(selection.anchorNode) &&
      text.length >= 2 &&
      text.length <= 4000 &&
      ([brief.overview, brief.why, ...brief.sections.map((s) => s.text)].some(
        (p) => p.includes(text),
      ) ||
        !!findTerm(text))
    ) {
      setHighlight(text);
      setExplain(false);
      setStatus("");
    }
  }
  function remember() {
    const term = findTerm(highlight);
    const questions = term
      ? createTermRecall(term)
      : createRecall(brief, highlight);
    if (!questions.length) {
      setStatus(
        "Choose a passage from one perspective, at least 25 characters long.",
      );
      return;
    }
    if (saveQuestions(stored, questions)) {
      setStatus(`${questions.length} questions saved to Recall.`);
      setSession(questions);
      setHighlight("");
    } else setStatus("Browser storage unavailable.");
  }
  return (
    <div ref={root} onMouseUp={select} onTouchEnd={select} onKeyUp={select}>
      {children}
      {highlight && (
        <aside className="highlight-toolbar" aria-label="Selected passage">
          <small>SELECTED PASSAGE</small>
          <p>
            {highlight.slice(0, 180)}
            {highlight.length > 180 ? "…" : ""}
          </p>
          <div className="button-row">
            <button
              className="quiet-button"
              onClick={() =>
                setStatus(
                  setDemoValue(`highlight:${brief.id}`, highlight)
                    ? "Passage saved to Library → Highlights."
                    : "Storage unavailable.",
                )
              }
            >
              Save
            </button>
            <button
              className="quiet-button"
              onClick={() => setShowNote(!showNote)}
            >
              Add note
            </button>
            <button
              className="button secondary small"
              disabled={
                !findTerm(highlight) && !createRecall(brief, highlight).length
              }
              onClick={remember}
            >
              Remember this
            </button>
            <button className="quiet-button" onClick={() => setExplain(true)}>
              Explain term
            </button>
            <button className="quiet-button" onClick={() => setExplain(true)}>
              Translate / clarify
            </button>
            <button className="quiet-button" onClick={() => setHighlight("")}>
              Dismiss
            </button>
          </div>
          {explain && (
            <div className="highlight-explanation">
              {(findTerm(highlight)
                ? [findTerm(highlight)!]
                : termsIn(highlight)
              ).length ? (
                (findTerm(highlight)
                  ? [findTerm(highlight)!]
                  : termsIn(highlight)
                )
                  .slice(0, 2)
                  .map((term) => <TermDetails key={term.id} term={term} />)
              ) : (
                <>
                  <h3>In simpler context</h3>
                  <p>{brief.overview}</p>
                  <p className="demo-note">
                    This is the article’s existing overview, not a new
                    translation. No approved translation is available for the
                    selected text; check the linked original source.
                  </p>
                </>
              )}
            </div>
          )}
          {showNote && (
            <label>
              Private note
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1500}
              />
              <button
                className="quiet-button"
                onClick={() =>
                  setStatus(
                    setDemoValue(
                      `note:brief-${brief.id}`,
                      `${highlight}\n\n${note}`,
                    )
                      ? "Note saved in this browser."
                      : "Storage unavailable.",
                  )
                }
              >
                Save note
              </button>
            </label>
          )}
        </aside>
      )}
      <section className="home-section">
        <span className="eyebrow">MAKE IT YOURS</span>
        <h2>Test your understanding</h2>
        <p>
          Select a passage in the reading to save it or remember it. You can
          also choose a passage below.
        </p>
        <details className="reading-disclosure">
          <summary>Choose a passage for Recall</summary>
          {brief.sections.map((s) => (
            <button
              className="rail-collection quiet-button"
              key={s.label}
              onClick={() => {
                setHighlight(s.text);
                setStatus("Passage selected. Use Remember this above.");
              }}
            >
              {s.label} →
            </button>
          ))}
        </details>
        <button
          className="button secondary"
          onClick={() =>
            setStatus(
              setDemoValue(
                `lesson:${brief.topic}`,
                complete === "done" ? "" : "done",
              )
                ? "Reading progress saved."
                : "Storage unavailable.",
            )
          }
        >
          {complete === "done"
            ? "Reading complete ✓ · Mark unread"
            : "Mark reading complete"}
        </button>
        {complete === "done" && (
          <button
            className="button primary"
            onClick={() => {
              const questions = createRecall(brief);
              if (saveQuestions(stored, questions)) setSession(questions);
              else setStatus("Storage unavailable.");
            }}
          >
            Test what you remember →
          </button>
        )}
        <p role="status">{status}</p>
      </section>
      {session && (
        <RecallSession
          key={session.map((q) => q.id).join()}
          questions={session}
          onClose={() => setSession(null)}
        />
      )}
    </div>
  );
}
export function RecallDashboard() {
  const questions = parseRecall(useDemoValue(KEY));
  const [session, setSession] = useState<RecallQuestion[] | null>(null);
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setToday(new Date()), 0);
    return () => clearTimeout(timer);
  }, []);
  const due = today ? questions.filter((q) => new Date(q.due) <= today) : [];
  return (
    <>
      <h2>{due.length} ready today</h2>
      <p>
        Only questions you chose to remember appear here. Stored in this
        browser.
      </p>
      {due.length > 0 && (
        <button className="button primary" onClick={() => setSession(due)}>
          Start review →
        </button>
      )}
      {[...new Set(questions.map((q) => q.topic))].map((slug) => {
        const group = questions.filter((q) => q.topic === slug);
        return (
          <article className="library-row" key={slug}>
            <div>
              <h3>{topics.find((t) => t.slug === slug)?.title}</h3>
              <p>
                {group.length} questions ·{" "}
                {due.filter((q) => q.topic === slug).length} due
              </p>
              <small>
                Next:{" "}
                {new Date(
                  [...group].sort((a, b) => a.due.localeCompare(b.due))[0].due,
                ).toLocaleDateString("en-GB")}
              </small>
            </div>
            <button className="quiet-button" onClick={() => setSession(group)}>
              Review topic →
            </button>
          </article>
        );
      })}
      {!questions.length && (
        <Link className="text-link" href={`/briefs/${briefs[0].id}`}>
          Read a brief and remember a passage →
        </Link>
      )}
      {session && (
        <RecallSession
          key={session.map((q) => q.id).join()}
          questions={session}
          onClose={() => setSession(null)}
        />
      )}
    </>
  );
}
