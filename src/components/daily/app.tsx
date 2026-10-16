"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Brand } from "@/components/brand";
import { journeys, lessons, recommendJourney } from "@/lib/daily/curriculum";
import { completeLesson, reviewConcept } from "@/lib/daily/model";
import { useDaily } from "./store";
import { glossary } from "@/lib/learning/glossary";

import { buildProfile, today } from "../../../packages/learning/services";
import { questions } from "../../../packages/learning/onboarding";
export function DailyOnboarding() {
  const d = useDaily();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [building, setBuilding] = useState(false);
  const q = questions[step];
  const selected = q ? (answers[q.key] ?? []) : [];
  function choose(value: string) {
    setAnswers({
      ...answers,
      [q.key]: q.multi
        ? selected.includes(value)
          ? selected.filter((x) => x !== value)
          : [...selected, value]
        : [value],
    });
  }
  function finish() {
    const p = buildProfile(answers);
    setBuilding(true);
    if (d.saveProfile(p)) router.push("/home");
    else setBuilding(false);
  }
  return (
    <section className="daily onboarding">
      <Brand />
      <progress aria-label="Onboarding progress" value={step} max={8} />
      {step < 8 ? (
        <>
          <p className="daily-kicker">YOUR BEGINNING · {step + 1} / 8</p>
          <h1>{q.title}</h1>
          <p className="daily-intro">{q.note}</p>
          <div className="daily-options">
            {q.options.map((option) => (
              <button
                key={option}
                aria-pressed={selected.includes(option)}
                onClick={() => choose(option)}
              >
                {option}
                <span>{selected.includes(option) ? "✓" : "+"}</span>
              </button>
            ))}
            {q.key === "optionalRegions" && (
              <>
                <label htmlFor="regions">Places, separated by commas</label>
                <input
                  id="regions"
                  maxLength={160}
                  value={selected.join(",")}
                  onChange={(e) =>
                    setAnswers({
                      ...answers,
                      optionalRegions: e.target.value.split(","),
                    })
                  }
                  placeholder="For example, Bosnia, Iraq, Morocco"
                />
              </>
            )}
          </div>
          <div className="daily-controls">
            <button
              className="button secondary"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
            <button
              className="button"
              disabled={!selected.length && step < 6}
              onClick={() => setStep(step + 1)}
            >
              {step >= 6 && !selected.length ? "Skip" : "Continue"} →
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="daily-kicker">YOUR QALMA PATH</p>
          <h1>Make room for a little wonder.</h1>
          <div className="path-summary">
            <strong>{answers.dailyMinutes?.[0]} a day</strong>
            <p>{answers.knowledgeLevel?.[0]}</p>
            <h2>{answers.interests?.join(" · ")}</h2>
            <p>{answers.goals?.join(" · ")}</p>
          </div>
          <p>
            We’ll start with{" "}
            {
              journeys.find(
                (j) => j.id === recommendJourney(answers.interests ?? []),
              )?.title
            }
            . Four introductory journeys are available today. Other interests
            are saved for future recommendations.
          </p>
          <button className="button" disabled={building} onClick={finish}>
            {building ? "Preparing your path…" : "Build my journey →"}
          </button>
          <button className="text-link" onClick={() => setStep(0)}>
            Adjust my answers
          </button>
          <p>
            Your path stays in this browser. No account or AI call is needed.
          </p>
        </>
      )}
      {d.error && <p role="alert">{d.error}</p>}
    </section>
  );
}
export function DailyToday() {
  const d = useDaily();
  if (!d.ready) return <p role="status">Opening your day…</p>;
  if (!d.profile) return <Welcome />;
  const { journey, nextLesson: lesson, due } = today(d.profile, d.state);
  const doneToday = Object.values(d.state.completedLessons).some(
    (t) => t.slice(0, 10) === new Date().toISOString().slice(0, 10),
  );
  return (
    <section className="daily">
      <p className="daily-kicker">A LITTLE EACH DAY</p>
      <h1>
        Welcome back.
        <br />
        Let curiosity lead.
      </h1>
      <div className="daily-hero">
        <span className="journey-art" aria-hidden="true">
          {journey.symbol}
        </span>
        <p className="daily-kicker">
          {doneToday
            ? "YOUR NEXT LESSON · WHEN YOU’RE READY"
            : "TODAY’S LESSON"}
        </p>
        <h2>{lesson?.title ?? "A journey worth remembering."}</h2>
        <p>
          {lesson
            ? `${lesson.minutes} minutes · ${journey.title}`
            : "You’ve completed this journey. Choose another whenever you like."}
        </p>
        <Link
          className="button"
          href={lesson ? `/lesson/${lesson.id}` : "/learn"}
        >
          {lesson ? "Start lesson" : "Find your next journey"} →
        </Link>
      </div>
      <div className="review-strip">
        <div>
          <p className="daily-kicker">READY TO REVIEW</p>
          <h2>
            {due.length
              ? `${due.length} concept${due.length === 1 ? "" : "s"}`
              : "A moment to let it settle."}
          </h2>
          <p>
            {due.length
              ? "Bring an idea back to mind."
              : "Your new concepts return for review tomorrow."}
          </p>
        </div>
        {due.length > 0 && (
          <Link className="button secondary" href="/review">
            Review →
          </Link>
        )}
      </div>
      <div className="daily-discovery">
        <p className="daily-kicker">A WORD TO CARRY WITH YOU</p>
        <span lang="ar">علم</span>
        <h2>Ilm · knowledge</h2>
        <p>Begin with curiosity. Return with a question.</p>
        <Link className="text-link" href="/glossary/ilm">
          Explore the word →
        </Link>
      </div>
      <p className="daily-footnote">
        {Object.keys(d.state.completedLessons).length} lessons completed ·{" "}
        {d.state.learningDays.length} learning days. Effort, never a measure of
        faith.
      </p>
    </section>
  );
}
function Welcome() {
  return (
    <section className="daily welcome">
      <p className="daily-kicker">YOUR DAILY MOMENT OF DISCOVERY</p>
      <h1>
        Learn something meaningful about Islam.
        <br />
        <em>And remember it.</em>
      </h1>
      <p className="daily-intro">
        One small lesson. A moment to reflect. A path that grows with you.
      </p>
      <Link className="button" href="/onboarding">
        Find my path →
      </Link>
      <Link className="text-link" href="/learn">
        Look around first
      </Link>
      <div className="welcome-orbit" aria-hidden="true">
        Learn <span>→</span> Recall <span>→</span> Grow
      </div>
    </section>
  );
}
export function DailyLearn({ journeyId }: { journeyId?: string }) {
  const d = useDaily();
  if (!d.ready) return <p role="status">Opening your journeys…</p>;
  const selected = journeys.find((j) => j.id === journeyId);
  const list = selected ? [selected] : journeys;
  return (
    <section className="daily">
      <p className="daily-kicker">
        {selected ? "YOUR JOURNEY" : "LEARN AT YOUR OWN PACE"}
      </p>
      <h1>{selected?.title ?? "Follow what moves you."}</h1>
      <p className="daily-intro">
        {selected?.purpose ??
          "Small lessons. Connected ideas. Choose your next direction."}
      </p>
      {!selected && d.profile && (
        <p>
          Current focus:{" "}
          <Link
            className="text-link"
            href={`/journey/${d.profile.primaryJourney}`}
          >
            {journeys.find((j) => j.id === d.profile!.primaryJourney)?.title}
          </Link>{" "}
          · <Link href="/onboarding">Change preferences</Link>
        </p>
      )}
      {list.map((j) => {
        const count = d.state.journeyProgress[j.id] ?? 0;
        const next = lessons.find(
          (l) => l.journey === j.id && !d.state.completedLessons[l.id],
        );
        return (
          <article className="journey-row" key={j.id}>
            <span className="journey-symbol" aria-hidden="true">
              {j.symbol}
            </span>
            <div>
              <p className="daily-kicker">
                {j.subject} · {j.level}
              </p>
              <h2>
                <Link href={`/journey/${j.id}`}>{j.title}</Link>
              </h2>
              <p>{j.purpose}</p>
              <p>5 lessons · about 5 minutes a day · {count} / 5 complete</p>
              <progress
                value={count}
                max={5}
                aria-label={`${j.title} progress`}
              />
              {selected ? (
                <ol className="journey-steps">
                  {lessons
                    .filter((l) => l.journey === j.id)
                    .map((l) => (
                      <li key={l.id}>
                        <Link href={`/lesson/${l.id}`}>
                          <span>
                            {d.state.completedLessons[l.id] ? "✓" : l.index + 1}
                          </span>
                          {l.title}
                          <small>
                            {d.state.completedLessons[l.id]
                              ? "Completed"
                              : next?.id === l.id
                                ? "Your next step"
                                : "Available to explore"}
                          </small>
                        </Link>
                      </li>
                    ))}
                </ol>
              ) : (
                <Link className="text-link" href={`/journey/${j.id}`}>
                  Explore journey →
                </Link>
              )}
              {selected && d.profile && (
                <button
                  className="button secondary"
                  onClick={() =>
                    d.saveProfile({
                      ...d.profile!,
                      primaryJourney: j.id,
                      activeJourneys: [
                        ...new Set([...d.profile!.activeJourneys, j.id]),
                      ],
                    })
                  }
                >
                  {d.profile.primaryJourney === j.id
                    ? "Your daily focus"
                    : "Make this my daily focus"}
                </button>
              )}
            </div>
          </article>
        );
      })}
      {!selected && (
        <>
          <h2>Recommended for you</h2>
          <p>
            {
              journeys.find(
                (j) => j.id === recommendJourney(d.profile?.interests ?? []),
              )?.title
            }{" "}
            — based on your selected interests, with no assumptions about
            belief.
          </p>
          <h2>Browse subjects</h2>
          <div className="subject-pills">
            {journeys.map((j) => (
              <Link key={j.id} href={`/journey/${j.id}`}>
                {j.subject}
              </Link>
            ))}
          </div>
        </>
      )}
      {d.error && <p role="alert">{d.error}</p>}
    </section>
  );
}
export function DailyLesson({ id }: { id: string }) {
  const d = useDaily();
  const lesson = lessons.find((l) => l.id === id);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(false);
  const [context, setContext] = useState("");
  if (!lesson)
    return (
      <section className="daily">
        <h1>Lesson not found.</h1>
        <Link href="/learn">Choose a journey</Link>
      </section>
    );
  const { term } = lesson;
  const journey = journeys.find((j) => j.id === lesson.journey)!;
  const labels = [
    "A QUESTION TO BEGIN",
    "ONE IDEA",
    "THE WORD BEHIND THE IDEA",
    "MAKE THE CONNECTION",
    "SOURCE & CONTEXT",
    "BRING IT TO MIND",
    "LESSON COMPLETE",
  ];
  function advance() {
    if (
      step === 5 &&
      !d.saveState(completeLesson(d.state, id, journey.id, term.id))
    )
      return;
    setStep(step + 1);
    setContext("");
  }
  return (
    <section className="daily lesson-player">
      <div className="lesson-top">
        <Link href={`/journey/${journey.id}`}>← Leave lesson</Link>
        <span>{step + 1} / 7</span>
        <button
          className="text-link"
          onClick={() =>
            d.saveState({
              ...d.state,
              savedItems: d.state.savedItems.includes(id)
                ? d.state.savedItems.filter((x) => x !== id)
                : [...d.state.savedItems, id],
            })
          }
        >
          {d.state.savedItems.includes(id) ? "Saved ✓" : "Save lesson"}
        </button>
      </div>
      <progress value={step + 1} max={7} aria-label="Lesson progress" />
      <p className="daily-kicker">{labels[step]}</p>
      {step === 0 ? (
        <>
          <span className="journey-symbol" aria-hidden="true">
            {journey.symbol}
          </span>
          <h1>{lesson.question}</h1>
          <p>
            First we’ll explore the idea. Then you’ll try explaining it
            yourself.
          </p>
        </>
      ) : step === 1 ? (
        <>
          <h1>{term.title}</h1>
          <p className="lesson-prose">{term.meaning}</p>
        </>
      ) : step === 2 ? (
        <>
          <div className="arabic-word" lang="ar">
            {term.arabic}
          </div>
          <h1>{term.transliteration}</h1>
          <p className="lesson-prose">{term.literal}</p>
          <p>
            Root: {term.root}. A root is a language aid; it does not replace the
            term’s contextual meaning.
          </p>
        </>
      ) : step === 3 ? (
        <>
          <h1>A word. An idea. A context.</h1>
          <div className="concept-map">
            <span>{term.literal}</span>
            <b aria-hidden="true">↓</b>
            <span>{term.title}</span>
            <b aria-hidden="true">↓</b>
            <span>{term.category}</span>
          </div>
          <p>{term.meaning}</p>
          <p>Think of one question this idea raises for you.</p>
        </>
      ) : step === 4 ? (
        <>
          <h1>Keep the context close.</h1>
          <p>{term.usageNote}</p>
          <div className="subject-pills">
            {term.sourceIds.map((s) => (
              <Link href={`/sources/${s}`} key={s} target="_blank">
                Read source: {s.replaceAll("-", " ")} ↗
              </Link>
            ))}
          </div>
          <p className="daily-footnote">
            Original Qalma introduction. Specialist review pending. This demo
            teaches vocabulary, not personal religious rulings.
          </p>
        </>
      ) : step === 5 ? (
        <>
          <h1>Now, in your own words.</h1>
          <p>{lesson.question}</p>
          <label htmlFor="lesson-answer">Your explanation</label>
          <textarea
            id="lesson-answer"
            maxLength={1200}
            rows={5}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setFeedback(false);
            }}
            placeholder="Imagine explaining it to a friend…"
          />
          <button
            className="button secondary"
            disabled={!answer.trim()}
            onClick={() => setFeedback(true)}
          >
            Check answer
          </button>
          {feedback && (
            <div className="recall-reflection" role="status">
              <p className="daily-kicker">SELF-REVIEW · NO AI GRADE</p>
              <h2>You got it?</h2>
              <p>Check whether your explanation captures: {term.meaning}</p>
              <h2>One thing to add</h2>
              <p>
                The literal meaning is {term.literal}. Connect it to its
                contextual use.
              </p>
              <h2>A better way to say it</h2>
              <p>
                {term.title}: {term.meaning}
              </p>
              <button className="text-link" onClick={() => setFeedback(false)}>
                Try again
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="completion-seal" aria-hidden="true">
            ✓
          </div>
          <h1>
            Something new,
            <br />
            now part of your path.
          </h1>
          <h2>Lesson complete</h2>
          <p>
            You learned {term.title}. One concept is in your memory queue, ready
            to review tomorrow.
          </p>
          <p>
            {d.state.journeyProgress[journey.id] ?? 0} / 5 lessons in{" "}
            {journey.title}
          </p>
          <Link className="button" href="/home">
            Continue tomorrow →
          </Link>
          <Link className="text-link" href="/review">
            Review a concept now
          </Link>
        </>
      )}
      {step < 5 && (
        <div className="context-actions">
          <button onClick={() => setContext(term.meaning)}>
            Revisit the core idea
          </button>
          <Link
            href={`/ask?question=${encodeURIComponent(`Explain ${term.title} in this context: ${term.meaning}`)}`}
          >
            Ask about this ↗
          </Link>
          {context && (
            <p role="status">
              For this demo, revisit the core explanation: {context}
            </p>
          )}
        </div>
      )}
      {step < 6 && (
        <div className="daily-controls">
          <button
            className="button secondary"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
          >
            Back
          </button>
          <button
            className="button"
            disabled={!d.ready || (step === 5 && !feedback)}
            onClick={advance}
          >
            {step === 5 ? "Complete lesson" : "Continue"} →
          </button>
        </div>
      )}
      {d.error && <p role="alert">{d.error}</p>}
    </section>
  );
}
export function DailyReview() {
  const d = useDaily();
  const [answer, setAnswer] = useState("");
  const [shown, setShown] = useState(false);
  const [practice, setPractice] = useState(false);
  const q = d.state.reviewQueue.find(
    (q) => practice || new Date(q.due) <= new Date(),
  );
  const term = glossary.find((t) => t.id === q?.conceptId);
  return (
    <section className="daily">
      <p className="daily-kicker">A MOMENT TO REMEMBER</p>
      <h1>{term ? `What does ${term.title} mean?` : "You’re caught up."}</h1>
      {term ? (
        <>
          <label htmlFor="review-answer">Explain it without looking.</label>
          <textarea
            id="review-answer"
            rows={5}
            value={answer}
            maxLength={1200}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <button
            className="button"
            disabled={!answer.trim()}
            onClick={() => setShown(true)}
          >
            Check answer
          </button>
          {shown && (
            <div className="recall-reflection">
              <p>Self-review · no automatic accuracy score</p>
              <h2>A better way to say it</h2>
              <p>{term.meaning}</p>
              <p>Literal meaning: {term.literal}</p>
              <h2>How did your explanation compare?</h2>
              <div className="daily-controls">
                {(["revisit", "comfortable"] as const).map((c) => (
                  <button
                    className="button secondary"
                    key={c}
                    onClick={() => {
                      if (d.saveState(reviewConcept(d.state, term.id, c))) {
                        setShown(false);
                        setAnswer("");
                        setPractice(false);
                      }
                    }}
                  >
                    {c === "revisit"
                      ? "One thing to revisit"
                      : "I explained this comfortably"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <p>
            Come back when your next concept is due. There’s no need to rush.
          </p>
          {d.state.reviewQueue.length > 0 && (
            <button
              className="button secondary"
              onClick={() => setPractice(true)}
            >
              Practise one now
            </button>
          )}
          <Link className="text-link" href="/home">
            Back to Today →
          </Link>
        </>
      )}
      {d.error && <p role="alert">{d.error}</p>}
    </section>
  );
}
export function DailyLibrary() {
  const d = useDaily();
  const [tab, setTab] = useState("Learned");
  const learned = lessons.filter((l) => d.state.completedLessons[l.id]);
  const concepts = [...new Set(learned.map((l) => l.term.id))];
  return (
    <section className="daily">
      <p className="daily-kicker">YOUR PERSONAL LIBRARY</p>
      <h1>
        Look how far
        <br />
        your curiosity goes.
      </h1>
      <p>
        {concepts.length} concepts explored · {d.state.reviewHistory.length}{" "}
        reviews completed
      </p>
      <div className="subject-pills" role="group" aria-label="Library sections">
        {[
          "Learned",
          "Saved lessons",
          "Concepts",
          "Completed Journeys",
          "Progress",
        ].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <Link href="/glossary">Glossary ↗</Link>
        <Link href="/archive">Highlights & earlier saves ↗</Link>
      </div>
      {tab === "Progress" ? (
        <>
          <h2>Your learning rhythm</h2>
          <p>
            {learned.length} lessons · {d.state.learningDays.length} learning
            days · {d.state.weakConcepts.length} concepts to revisit
          </p>
          <p>
            Review accuracy is not measured in self-review mode. Confidence
            reflects your own assessment.
          </p>
          <h2>Milestones</h2>
          {learned.length > 0 ? (
            <p className="milestone">
              ✧ First steps — you completed your first lesson.
            </p>
          ) : (
            <p>Your first milestone begins with one lesson.</p>
          )}
          {d.state.learningDays.length >= 7 && (
            <p className="milestone">✧ Seven learning days</p>
          )}
          <p>These celebrate learning effort, never religious standing.</p>
        </>
      ) : tab === "Completed Journeys" ? (
        journeys
          .filter((j) => (d.state.journeyProgress[j.id] ?? 0) >= 5)
          .map((j) => (
            <p key={j.id} className="milestone">
              ✓ {j.title}
            </p>
          ))
      ) : tab === "Concepts" ? (
        concepts.map((id) => (
          <p key={id}>
            <Link className="text-link" href={`/glossary/${id}`}>
              {glossary.find((t) => t.id === id)?.title} →
            </Link>
          </p>
        ))
      ) : (
        (tab === "Saved lessons"
          ? lessons.filter((l) => d.state.savedItems.includes(l.id))
          : learned
        ).map((l) => (
          <article className="library-line" key={l.id}>
            <Link href={`/lesson/${l.id}`}>{l.title} →</Link>
            <span>{journeys.find((j) => j.id === l.journey)?.subject}</span>
          </article>
        ))
      )}
      {learned.length === 0 && tab === "Learned" && (
        <p>
          Your first lesson will live here.{" "}
          <Link className="text-link" href="/home">
            Start today →
          </Link>
        </p>
      )}
      <p className="daily-footnote">
        Saved privately in this browser. Your earlier Qalma notes and highlights
        have been preserved.
      </p>
    </section>
  );
}
