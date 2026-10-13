"use client";
import { readingEdition, sectionPassage } from "@/lib/reading/catalog";
import { inferUnderstanding } from "@/lib/tutor/client";
import { composeTutorFeedback, tutorEvidence } from "@/lib/tutor/evaluate";
import type { TutorResult } from "@/lib/tutor/types";
import { getSources } from "@/lib/content/corpus";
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
    [feedback, setFeedback] = useState<TutorResult | null>(null),
    [checking, setChecking] = useState(false),
    [progress, setProgress] = useState(""),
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
  async function check(unknown = false) {
    setError("");
    setChecking(true);
    setProgress(
      "Preparing the on-device tutor. First use downloads an approximately 87 MB model; your answer stays on this device.",
    );
    const evidence = tutorEvidence(q);
    let scores = null;
    if (!unknown) {
      try {
        scores = await inferUnderstanding(
          answer,
          evidence.ideas.map((i) => i.statement),
          (done, total, loading) =>
            setProgress(
              loading
                ? `Downloading the on-device tutor: ${done}% · Your answer stays private.`
                : `Considering idea ${done} of ${total}…`,
            ),
        );
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Semantic tutor unavailable.",
        );
      }
    }
    const result = composeTutorFeedback(evidence, answer, scores);
    if (unknown)
      result.summary =
        "That’s okay. Start with the explanation below, then close it and try putting the central idea into your own words. No assessment was made.";
    setFeedback(result);
    setChecked(true);
    setChecking(false);
    setProgress("");
    track("recall_answered");
  }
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
    setFeedback(null);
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
            Your answer from memory · up to 1,200 characters
            <textarea
              rows={4}
              value={answer}
              maxLength={1200}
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
              disabled={!answer.trim() || checking}
              onClick={() => void check()}
            >
              Check answer
            </button>
            <button
              className="quiet-button"
              disabled={checking}
              onClick={() => void check(true)}
            >
              I don’t know
            </button>
          </div>
        </>
      ) : (
        feedback && (
          <div className="recall-feedback">
            <span className="eyebrow">
              {feedback.mode === "semantic"
                ? "Semantic reading tutor"
                : "Source-based self-review"}
            </span>
            <p>{feedback.summary}</p>
            {feedback.mode === "semantic" && !feedback.copied && (
              <p className="source-status">
                {feedback.assessed} of {feedback.total} reading ideas recognised
                · {feedback.revisit.length + feedback.corrections.length} to
                revisit
              </p>
            )}
            {feedback.understood.length > 0 && (
              <>
                <h4>What you understood</h4>
                {feedback.understood.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </>
            )}
            {feedback.corrections.length > 0 && (
              <>
                <h4>A distinction to check</h4>
                {feedback.corrections.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </>
            )}
            {feedback.revisit.length > 0 && (
              <>
                <h4>Build on your answer</h4>
                {feedback.revisit.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </>
            )}
            <h4>A stronger, source-grounded explanation</h4>
            <blockquote>{feedback.strongerAnswer}</blockquote>
            <h4>Why this matters</h4>
            <p>{feedback.why}</p>
            <details>
              <summary>Scope and qualifications</summary>
              <p>{feedback.qualification}</p>
            </details>
            <button
              className="button secondary"
              onClick={() => {
                setChecked(false);
                setFeedback(null);
              }}
            >
              Try again in your own words
            </button>
            <div className="citation-links">
              {getSources(q.sourceIds).map((s) => (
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
                    {
                      {
                        "Review again": "Review tomorrow",
                        Almost: "Review in 3 days",
                        "Got it": "I’ve got it",
                        Easy: "This feels easy",
                      }[r]
                    }{" "}
                    ·{" "}
                    {
                      scheduleRecall(stored.find((s) => s.id === q.id) ?? q, r)
                        .interval
                    }
                    days
                  </button>
                ),
              )}
            </div>
          </div>
        )
      )}
      <p className="demo-note">
        Language inference compares your meaning with the reading’s ideas on
        this device. It can make mistakes; it does not judge religious truth.
        Review the cited explanation and choose your own practice interval.
      </p>
      <p role="status">{progress || error}</p>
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
  const edition = readingEdition(brief.id);
  const complete = useDemoValue(`lesson:${brief.topic}`);
  const [highlight, setHighlight] = useState(""),
    [note, setNote] = useState(""),
    [showNote, setShowNote] = useState(false),
    [explain, setExplain] = useState<false | "terms" | "passage">(false),
    [status, setStatus] = useState(""),
    [session, setSession] = useState<RecallQuestion[] | null>(null),
    [added, setAdded] = useState<RecallQuestion[] | null>(null);
  function select() {
    const selection = window.getSelection();
    const text = selection?.toString().trim() ?? "";
    if (
      selection?.anchorNode &&
      root.current?.contains(selection.anchorNode) &&
      text.length >= 2 &&
      text.length <= 4000 &&
      ([
        brief.overview,
        brief.why,
        ...brief.sections.map((s) => s.text),
        ...(edition?.sections.flatMap((s) => [
          s.authorArgument,
          s.explanation,
          s.why,
          sectionPassage(s),
        ]) ?? []),
      ].some((p) => p.includes(text)) ||
        !!findTerm(text))
    ) {
      setHighlight(text);
      setAdded(null);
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
      setAdded(questions);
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
            <button
              className="quiet-button"
              onClick={() => setExplain("terms")}
            >
              Explain term
            </button>
            <button
              className="quiet-button"
              onClick={() => setExplain("passage")}
            >
              Explain passage
            </button>
            <button className="quiet-button" onClick={() => setHighlight("")}>
              Dismiss
            </button>
          </div>
          {added && (
            <div className="button-row">
              <p>Added to Recall.</p>
              <button
                className="button primary"
                onClick={() => {
                  setSession(added);
                  setAdded(null);
                  setHighlight("");
                }}
              >
                Ask me now
              </button>
              <button
                className="button secondary"
                onClick={() => {
                  setAdded(null);
                  setHighlight("");
                  setStatus("Saved for your next review in Library → Recall.");
                }}
              >
                Review later
              </button>
            </div>
          )}
          {explain && (
            <div className="highlight-explanation">
              {explain === "terms" &&
              (findTerm(highlight)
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
                  <p>
                    {edition?.sections.find((s) =>
                      sectionPassage(s).includes(highlight),
                    )?.explanation ??
                      brief.sections.find((s) => s.text.includes(highlight))
                        ?.text ??
                      brief.overview}
                  </p>
                  <p className="demo-note">
                    This explanation comes from the selected reading’s context.
                    It is not a new translation; open the cited original for its
                    complete wording.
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
      <section className="home-section" id="recall">
        <span className="eyebrow">MAKE IT YOURS</span>
        <h2>Test your understanding</h2>
        <p>
          Select a passage in the reading to save it or remember it. You can
          also choose a passage below.
        </p>
        <details className="reading-disclosure">
          <summary>Choose a passage for Recall</summary>
          {(edition
            ? edition.sections.map((s) => ({
                label: s.title,
                text: sectionPassage(s),
              }))
            : brief.sections
          ).map((s) => (
            <button
              className="rail-collection quiet-button"
              key={s.label}
              onClick={() => {
                setHighlight(s.text);
                setAdded(null);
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
