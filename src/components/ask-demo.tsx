"use client";
import { useState } from "react";
import Link from "next/link";
import { CollectionPicker } from "./content-tools";
import { DemoToggle } from "./demo-actions";
const question = "How do Ash’ari and Mu’tazili approaches to free will differ?";
const modes = ["Quick answer", "Go deeper", "Compare views", "Primary sources"];
export function AskDemo({ open = false }: { open?: boolean }) {
  const [q, setQ] = useState(open ? question : "");
  const [answer, setAnswer] = useState(open);
  const [mode, setMode] = useState("Quick answer");
  const [notice, setNotice] = useState("");
  return (
    <div className="ask-workspace">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim() === question) {
            setAnswer(true);
            setNotice("");
          } else {
            setNotice(
              "This preview has one curated demonstration. Select the example below to explore it. No question was sent to an AI service.",
            );
            setAnswer(false);
          }
        }}
      >
        <label className="sr-only" htmlFor="question">
          Your question
        </label>
        <textarea
          id="question"
          rows={4}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask Qalma anything about Islamic thought, history or sources…"
        />
        <div className="ask-controls">
          <div className="mode-buttons" aria-label="Answer mode">
            {modes.map((m) => (
              <button
                type="button"
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
          <button className="button primary small" disabled={!q.trim()}>
            Explore question →
          </button>
        </div>
      </form>
      <div className="example-prompts">
        <small>TRY THE DEMO</small>
        <button
          onClick={() => {
            setQ(question);
            setAnswer(true);
            setNotice("");
          }}
        >
          {question} ↗
        </button>
        <button
          onClick={() => {
            setQ(question);
            setAnswer(true);
            setMode("Primary sources");
            setNotice("");
          }}
        >
          Which primary texts should I compare?
        </button>
      </div>
      <p className="demo-note">
        Curated demonstration · No live AI · No generated Qur’an or hadith text
      </p>
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      {answer && (
        <article className="demo-answer" data-mode={mode} aria-live="polite">
          <div className="answer-heading">
            <span className="eyebrow">DEMO ANSWER · {mode.toUpperCase()}</span>
            <span>Reviewed source links below</span>
          </div>
          <h2>{question}</h2>
          <section>
            <h3>Summary</h3>
            <p>
              Broadly, Ash’ari accounts distinguish God’s creation of an act
              from a person’s acquisition of it (kasb). Mu’tazili accounts give
              human agency a stronger causal role, closely connected to their
              understanding of divine justice. Neither tradition is uniform.
            </p>
          </section>
          {mode === "Go deeper" && (
            <section>
              <h3>Why the distinction matters</h3>
              <p>
                The debate concerns responsibility as well as causation: what
                makes an act attributable to a person, and how does that fit
                with divine power? Later authors develop these questions in
                different ways. Compare named authors before treating a school
                as a single position.
              </p>
            </section>
          )}
          {mode === "Compare views" && (
            <div className="comparison">
              <div>
                <span className="eyebrow">ASH’ARI ACCOUNTS</span>
                <h3>Creation and acquisition</h3>
                <p>
                  Divine creation of acts is distinguished from human
                  acquisition and responsibility.
                </p>
              </div>
              <div>
                <span className="eyebrow">MU’TAZILI ACCOUNTS</span>
                <h3>Agency and justice</h3>
                <p>
                  Human causal agency is central to explaining moral
                  responsibility.
                </p>
              </div>
            </div>
          )}
          <section className="primary-reading">
            <h3>Primary sources</h3>
            <p>
              For direct comparison, begin with al-Ash’ari’s{" "}
              <i>Kitāb al-Lumaʿ</i> and ʿAbd al-Jabbar’s <i>al-Mughnī</i>. These
              are reading directions, not verified quotations or
              edition-specific citations. Consult reliable editions with
              scholarly guidance.
            </p>
          </section>
          <section>
            <h3>Interpretations</h3>
            <p>
              The Stanford Encyclopedia of Philosophy’s account of causation
              provides a scholarly overview of the debate and the term kasb. It
              is secondary scholarship, not a primary theological text.
            </p>
          </section>
          <section>
            <h3>Areas of disagreement</h3>
            <p>
              The scope of human power, the relationship between willing and
              acting, and the grounds of responsibility remain points of debate.
              “Free will” can obscure differences in the questions these authors
              ask.
            </p>
          </section>
          <section className="answer-sources">
            <h3>Sources</h3>
            <a
              href="https://plato.stanford.edu/entries/arabic-islamic-causation/"
              target="_blank"
              rel="noopener noreferrer"
            >
              01 · Stanford Encyclopedia of Philosophy — Causation in Arabic and
              Islamic Thought ↗
            </a>
            <p>
              No scripture is quoted. This short educational overview is not a
              religious ruling.
            </p>
          </section>
          <div className="answer-connections">
            <Link href="/explore/free-will-qadr" className="text-link">
              Explore this topic →
            </Link>
            <Link href="/search?q=theology" className="text-link">
              Related writing →
            </Link>
            <CollectionPicker item="free-will-answer" />
          </div>
          <div className="post-footer">
            <Link href="/learn?view=lesson" className="text-link">
              Learn this topic →
            </Link>
            <DemoToggle id="free-will-answer" />
            <Link href="/community/understanding-kasb" className="text-link">
              See discussion →
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}
