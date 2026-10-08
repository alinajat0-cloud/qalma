"use client";
import { useState } from "react";
import Link from "next/link";
import { retrieveAnswer } from "@/lib/content/retrieve";
import { ResearchSource } from "./editorial-ui";
import { DemoToggle } from "./demo-actions";
import { CollectionPicker } from "./content-tools";
import { CreateFlow } from "./create-flow";
const examples = [
  "Free will and qadr",
  "What does tafsir help me understand?",
  "How did hadith transmission work?",
  "Women in scholarship",
  "Does AI undermine religion?",
  "Why follow a madhhab?",
];
export function AskDemo({ initial = "" }: { initial?: string }) {
  const [q, setQ] = useState(initial),
    [submitted, setSubmitted] = useState(initial),
    [mode, setMode] = useState("Overview");
  const answer = submitted ? retrieveAnswer(submitted) : null;
  function ask(value: string) {
    setQ(value);
    setSubmitted(value);
  }
  return (
    <div className="ask-workspace">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(q.trim());
        }}
      >
        <label className="sr-only" htmlFor="question">
          Your question
        </label>
        <textarea
          id="question"
          rows={3}
          maxLength={1000}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Bring a question about Islamic thought, history, or sources…"
        />
        <div className="ask-controls">
          <div className="mode-buttons" aria-label="Reading mode">
            {["Overview", "Compare perspectives", "Primary sources"].map(
              (m) => (
                <button
                  type="button"
                  aria-pressed={m === mode}
                  onClick={() => setMode(m)}
                  key={m}
                >
                  {m}
                </button>
              ),
            )}
          </div>
          <button className="button primary small" disabled={!q.trim()}>
            Explore question →
          </button>
        </div>
      </form>
      <div className="example-prompts">
        <small>START WITH A QUESTION</small>
        {examples.map((e) => (
          <button key={e} onClick={() => ask(e)}>
            {e} ↗
          </button>
        ))}
      </div>
      <p className="demo-note">
        Private, browser-side retrieval · No question is sent to an AI provider
        · No generated Qur’an or hadith
      </p>
      {answer && (
        <article className="demo-answer" aria-live="polite">
          <span className="eyebrow">
            {answer.status === "grounded"
              ? "SOURCE-GROUNDED READING MAP"
              : "MORE EVIDENCE NEEDED"}
          </span>
          <h2>{submitted}</h2>
          <p className="notice">{answer.note}</p>
          {answer.personal && (
            <p className="source-prompt">
              This may concern a personal ruling. General reading cannot
              evaluate your circumstances; consult a qualified scholar with the
              relevant details.
            </p>
          )}
          {answer.topic && (
            <>
              <h3>What the corpus supports: {answer.topic.title}</h3>
              {mode !== "Primary sources" && (
                <section className="perspective-list">
                  {answer.sections
                    .slice(0, mode === "Overview" ? 2 : undefined)
                    .map((s) => (
                      <div className="perspective-card" key={s.label}>
                        <span className="eyebrow">{s.label}</span>
                        <p>{s.text}</p>
                        <div className="citation-links">
                          {s.sourceIds.map((id) => (
                            <a href={`#${id}`} key={id}>
                              {answer.sources.find((s) => s.id === id)!.title} ↓
                            </a>
                          ))}
                        </div>
                      </div>
                    ))}
                </section>
              )}
              <section className="answer-sources">
                <h3>
                  {mode === "Primary sources"
                    ? "Primary references"
                    : "Inspect the sources"}
                </h3>
                {answer.sources
                  .filter(
                    (s) =>
                      mode !== "Primary sources" || s.source_type === "PRIMARY",
                  )
                  .map((s) => (
                    <ResearchSource source={s} key={s.id} />
                  ))}
                {mode === "Primary sources" &&
                  !answer.sources.some((s) => s.source_type === "PRIMARY") && (
                    <p>
                      No primary text is curated for this answer yet. The other
                      modes show the available scholarly context.
                    </p>
                  )}
              </section>
              <div className="answer-connections">
                <Link
                  href={`/explore/${answer.topic.slug}`}
                  className="text-link"
                >
                  Explore related topic →
                </Link>
                <DemoToggle id={`answer-${answer.topic.slug}`} />
                <CollectionPicker item={`answer-${answer.topic.slug}`} />
                <CreateFlow
                  key={submitted}
                  discussion
                  initialTitle={submitted}
                  initialSource={answer.sources[0]?.url}
                />
              </div>
              <section>
                <h3>Ask a follow-up</h3>
                <div className="example-prompts">
                  {(answer.related.length
                    ? answer.related.map((t) => t.title)
                    : [
                        "Reason & revelation",
                        "Hadith transmission",
                        "The ethics of disagreement",
                      ]
                  ).map((t) => (
                    <button key={t} onClick={() => ask(t)}>
                      {t} →
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </article>
      )}
    </div>
  );
}
