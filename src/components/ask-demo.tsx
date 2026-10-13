"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { retrieveAnswer } from "@/lib/content/retrieve";
import { semanticSearch } from "@/lib/semantic/search";
import { briefs } from "@/lib/content/corpus";
import { ResearchSource } from "./editorial-ui";
import { DemoToggle } from "./demo-actions";
import { CollectionPicker } from "./content-tools";
import { CreateFlow } from "./create-flow";
import { AcademicLiterature } from "./academic-literature";
import { TermText } from "./glossary";
import { track } from "@/lib/privacy/analytics";
const examples = [
  "What does the Qur’an say about female rights?",
  "Is our fate written for us and to what extent is it dependent on us?",
  "Why are there different schools of law?",
  "How did hadith transmission work?",
  "What does remembering Allah mean?",
];
export function AskDemo({ initial = "" }: { initial?: string }) {
  const [q, setQ] = useState(initial),
    [submitted, setSubmitted] = useState(initial);
  const [semantic, setSemantic] = useState<{
    question: string;
    hits: { slug: string; score: number }[];
  } | null>(null);
  const [status, setStatus] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!submitted) return;
    track("ask_answer_opened");
    let active = true;
    semanticSearch(submitted)
      .then((hits) => {
        if (active) {
          setSemantic({ question: submitted, hits });
          setStatus(
            "Semantic model ready · Questions processed on this device",
          );
        }
      })
      .catch(() => {
        if (active)
          setStatus(
            "Model unavailable · Local spelling and concept matching used",
          );
      });
    return () => {
      active = false;
    };
  }, [submitted]);
  const answer = submitted
    ? retrieveAnswer(
        submitted,
        semantic?.question === submitted ? semantic.hits : undefined,
      )
    : null;
  const brief = briefs.find(
    (b) =>
      b.topic === answer?.topic?.slug && b.type !== "From the Wider Discussion",
  );
  function ask(value: string) {
    track("ask_submitted");
    setQ(value);
    setSubmitted(value.trim());
    setStatus(
      "Loading semantic search · A local reading map is available while the model loads",
    );
  }
  return (
    <div className="ask-workspace">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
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
          <small>Find a cited explanation and related reading.</small>
          <button className="button primary small" disabled={!q.trim()}>
            Ask →
          </button>
        </div>
      </form>
      {!submitted && (
        <div className="example-prompts">
          <small>TRY A QUESTION</small>
          {examples.map((e) => (
            <button key={e} onClick={() => ask(e)}>
              {e} ↗
            </button>
          ))}
        </div>
      )}
      <p className="demo-note" role="status">
        {status ||
          "Private on-device search. First use downloads a small language model; no question is sent to an AI provider."}
      </p>
      {answer && (
        <article className="demo-answer" aria-live="polite">
          <span className="eyebrow">
            {answer.status === "grounded"
              ? "A SOURCE-LINKED STARTING POINT"
              : "MORE EVIDENCE NEEDED"}
          </span>
          <h2>{submitted}</h2>
          {answer.personal && (
            <p className="notice">
              Personal rulings need a qualified scholar who understands your
              circumstances.
            </p>
          )}
          {brief && answer.topic ? (
            <>
              <section className="article-prose">
                <h3>Short answer</h3>
                {answer.shortAnswer?.map((text, i) => (
                  <p key={i}>
                    <TermText text={text} />
                  </p>
                ))}
                <h3>Key themes</h3>
                <ul>
                  {answer.themes?.map((theme) => (
                    <li key={theme}>{theme}</li>
                  ))}
                </ul>
                <h3>Relevant Qur’an, hadith & scholarship</h3>
                <div className="citation-links">
                  {answer.sources
                    .filter((s) => s.source_type === "PRIMARY")
                    .slice(0, 6)
                    .map((s) => (
                      <Link key={s.id} href={`/sources/${s.id}`}>
                        {s.title} ↗
                      </Link>
                    ))}
                </div>
                <h3>Where interpretations differ</h3>
                <p>{answer.disagreement}</p>
              </section>
              <details className="reading-disclosure">
                <summary>
                  Explore the argument · {answer.sections.length}
                </summary>
                {answer.sections.map((s) => (
                  <section key={s.label}>
                    <h3>{s.label}</h3>
                    <p>{s.text}</p>
                    <div className="citation-links">
                      {s.sourceIds.map((id) => (
                        <Link href={`/sources/${id}`} key={id}>
                          {answer.sources.find((c) => c.id === id)!.author} ↗
                        </Link>
                      ))}
                    </div>
                  </section>
                ))}
              </details>
              <details className="reading-disclosure">
                <summary>Sources used · {answer.sources.length}</summary>
                {answer.sources.map((s) => (
                  <ResearchSource source={s} key={s.id} />
                ))}
              </details>
              <div className="answer-connections">
                <DemoToggle id={`answer-${answer.topic.slug}`} />
                <CollectionPicker item={`brief-${brief.id}`} />
                <button
                  className="quiet-button"
                  onClick={() => {
                    setQ("");
                    input.current?.focus();
                  }}
                >
                  Ask follow-up
                </button>
                <CreateFlow
                  key={submitted}
                  discussion
                  initialTitle={submitted}
                  initialSource={answer.sources[0]?.url}
                />
              </div>
              <section className="home-section">
                <h3>Continue exploring</h3>
                <Link
                  className="rail-collection"
                  href={`/explore/${answer.topic.slug}`}
                >
                  {answer.topic.title} →
                </Link>
                <Link className="rail-collection" href={`/briefs/${brief.id}`}>
                  Go deeper: {brief.title} →
                </Link>
                <Link
                  className="rail-collection"
                  href={`/briefs/${brief.id}#recall`}
                >
                  Test yourself on this reading →
                </Link>
              </section>
              <AcademicLiterature
                key={answer.topic.slug}
                topic={answer.topic.slug}
              />
              <details className="moderation-details">
                <summary>How this answer was prepared</summary>
                <p>{answer.note}</p>
                <p>
                  Explicit intent and concepts select relevant explanations;
                  sentence embeddings expand discovery. The answer uses existing
                  cited editorial summaries, not newly generated claims. Newly
                  discovered academic records and public discussion are not used
                  as religious authority.
                </p>
              </details>
            </>
          ) : (
            <>
              <p>{answer.note}</p>
              <h3>Browse available material</h3>
              {answer.related.map((t) => (
                <Link
                  className="rail-collection"
                  key={t.slug}
                  href={`/explore/${t.slug}`}
                >
                  {t.title} →
                </Link>
              ))}
            </>
          )}
        </article>
      )}
    </div>
  );
}
