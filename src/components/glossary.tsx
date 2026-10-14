"use client";
import { track } from "@/lib/privacy/analytics";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
  splitTermText,
  normalizeTerm,
  glossary,
  type GlossaryTerm,
} from "@/lib/learning/glossary";
import { getSources } from "@/lib/content/corpus";
import { createTermRecall, parseRecall } from "@/lib/recall/engine";
import { DemoToggle, setDemoValue, useDemoValue } from "./demo-actions";
import { RecallSession } from "./recall";
import type { RecallQuestion } from "@/lib/recall/engine";
export function TermDetails({
  term,
  compact = false,
}: {
  term: GlossaryTerm;
  compact?: boolean;
}) {
  const [status, setStatus] = useState("");
  const [session, setSession] = useState<RecallQuestion[] | null>(null);
  const stored = parseRecall(useDemoValue("recall:v1"));
  const added = useDemoValue(`glossary:${term.id}`);
  return (
    <section className="term-details">
      <span className="eyebrow">
        {term.category} · {term.transliteration}
      </span>
      <h2>
        {term.title}{" "}
        <span lang="ar" dir="rtl">
          {term.arabic}
        </span>
      </h2>
      <dl>
        <dt>Root letters</dt>
        <dd lang="ar" dir="rtl">
          {term.root}
        </dd>
        <dt>Literal meaning</dt>
        <dd>{term.literal}</dd>
        <dt>In context</dt>
        <dd>{term.meaning}</dd>
      </dl>
      {!compact && <p className="demo-note">{term.usageNote}</p>}
      <div className="button-row">
        <DemoToggle id={`term-${term.id}`} />
        {compact ? (
          <Link className="quiet-button" href={`/glossary/${term.id}`}>
            Learn more
          </Link>
        ) : (
          <button
            className="quiet-button"
            onClick={() =>
              setStatus(
                setDemoValue(
                  `glossary:${term.id}`,
                  added === "yes" ? "" : "yes",
                )
                  ? added === "yes"
                    ? "Removed from your glossary."
                    : "Added to your private glossary."
                  : "Storage unavailable.",
              )
            }
          >
            {added === "yes" ? "In your glossary ✓" : "Add to glossary"}
          </button>
        )}
        <button
          className="button secondary small"
          onClick={() => {
            const questions = createTermRecall(term);
            const map = new Map(stored.map((q) => [q.id, q]));
            questions.forEach((q) => {
              if (!map.has(q.id)) map.set(q.id, q);
            });
            if (setDemoValue("recall:v1", JSON.stringify([...map.values()]))) {
              setSession(questions);
              setStatus("Added to Recall.");
            } else setStatus("Storage unavailable.");
          }}
        >
          Remember
        </button>
      </div>
      <p role="status">{status}</p>
      {!compact && (
        <>
          <h3>Related concepts</h3>
          <div className="citation-links">
            {term.related.map((id) => (
              <Link key={id} href={`/glossary/${id}`}>
                {glossary.find((t) => t.id === id)?.title} →
              </Link>
            ))}
          </div>
          <h3>Read in context</h3>
          {term.topics.map((slug) => (
            <Link
              className="rail-collection"
              key={slug}
              href={`/explore/${slug}`}
            >
              Explore {slug.replaceAll("-", " ")} →
            </Link>
          ))}
          <details className="reading-disclosure">
            <summary>References & editorial status</summary>
            <p>{term.status}</p>
            {getSources(term.sourceIds).map((s) => (
              <a
                className="rail-collection"
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.title} ↗
              </a>
            ))}
          </details>
        </>
      )}
      {session && (
        <RecallSession questions={session} onClose={() => setSession(null)} />
      )}
    </section>
  );
}
function TermDialog({
  term,
  onClose,
}: {
  term: GlossaryTerm;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="composer-dialog glossary-dialog"
      aria-label={`${term.title} explanation`}
      onClose={onClose}
    >
      <div className="dialog-top">
        <Link href={`/glossary/${term.id}`} onClick={onClose}>
          Open glossary entry →
        </Link>
        <button className="quiet-button" onClick={onClose}>
          Close explanation
        </button>
      </div>
      <TermDetails term={term} compact />
    </dialog>
  );
}
export function TermButton({
  term,
  children,
}: {
  term: GlossaryTerm;
  children?: React.ReactNode;
}) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button
        className="term-link"
        onClick={() => {
          track("term_lookup");
          setOpened(true);
        }}
        aria-label={`Explain ${term.title}`}
      >
        {children ?? term.title}
      </button>
      {opened &&
        createPortal(
          <TermDialog term={term} onClose={() => setOpened(false)} />,
          document.body,
        )}
    </>
  );
}
export function TermText({ text }: { text: string }) {
  return (
    <>
      {splitTermText(text).map(({ text: part, term }, i) => {
        return term ? (
          <TermButton term={term} key={i}>
            {part}
          </TermButton>
        ) : (
          part
        );
      })}
    </>
  );
}
export function GlossaryBrowser() {
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("All"),
    [category, setCategory] = useState("All");
  const letters = [
    ...new Set(
      glossary.map((t) => t.title.replace(/^[^a-zA-Z]+/, "")[0].toUpperCase()),
    ),
  ].sort();
  const results = glossary.filter(
    (t) =>
      (letter === "All" ||
        t.title.replace(/^[^a-zA-Z]+/, "")[0].toUpperCase() === letter) &&
      (category === "All" || t.category === category) &&
      normalizeTerm(
        [t.title, t.arabic, t.transliteration, t.meaning, ...t.aliases].join(
          " ",
        ),
      ).includes(normalizeTerm(query)),
  );
  return (
    <>
      <label className="search-field">
        <span className="sr-only">Find a term</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a word, Arabic term or meaning…"
        />
      </label>
      <div className="button-row">
        <label>
          Subject{" "}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {["All", ...new Set(glossary.map((t) => t.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <p>
          {results.length} of {glossary.length} terms
        </p>
      </div>
      <nav
        className="filter-row glossary-alphabet"
        aria-label="Browse glossary by letter"
      >
        {["All", ...letters].map((l) => (
          <button
            key={l}
            aria-pressed={letter === l}
            onClick={() => setLetter(l)}
          >
            {l}
          </button>
        ))}
      </nav>
      <div className="subject-grid">
        {results.map((t) => (
          <Link href={`/glossary/${t.id}`} className="subject-card" key={t.id}>
            <h2>
              {t.title} <span lang="ar">{t.arabic}</span>
            </h2>
            <p>{t.literal}</p>
          </Link>
        ))}
      </div>
      {!results.length && (
        <p>
          No matching entry. Try another spelling. No definition is generated
          for an unknown term.
        </p>
      )}
    </>
  );
}
