"use client";
import { useState } from "react";
import Link from "next/link";
import { setDemoValue, useDemoValue } from "./demo-actions";
const phrases = [
  {
    arabic: "سبحان الله",
    transliteration: "Subḥān Allāh",
    translation: "Glory be to Allah",
    count: 33,
  },
  {
    arabic: "الحمد لله",
    transliteration: "Al-ḥamdu lillāh",
    translation: "Praise belongs to Allah",
    count: 33,
  },
  {
    arabic: "الله أكبر",
    transliteration: "Allāhu akbar",
    translation: "Allah is greater",
    count: 34,
  },
];
export function PrivateTools() {
  const journal = useDemoValue("private:journal");
  const [draft, setDraft] = useState<string | null>(null),
    [status, setStatus] = useState("");
  const [index, setIndex] = useState(0),
    [count, setCount] = useState(0);
  const phrase = phrases[index];
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">PRIVATE BY DEFAULT</span>
        <h1>My Qalma</h1>
        <p>
          Your reflections and learning history stay in this browser. Nothing
          here is published or used for advertising.
        </p>
      </header>
      <div className="filter-row">
        <Link className="button secondary" href="/learn">
          Learning & recall
        </Link>
        <Link className="button secondary" href="/library">
          Your library
        </Link>
        <Link className="button secondary" href="/onboarding">
          Learning interests
        </Link>
        <Link className="button secondary" href="/profile">
          Profile & followed authors
        </Link>
      </div>
      <section className="home-section">
        <h2>Private reflection</h2>
        <label>
          Journal or gratitude note
          <textarea
            className="private-journal"
            rows={6}
            maxLength={10000}
            value={draft ?? journal}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="What did you understand today? What would you like to return to?"
          />
        </label>
        <button
          className="button secondary"
          onClick={() =>
            setStatus(
              setDemoValue("private:journal", draft ?? journal)
                ? "Saved only in this browser."
                : "Storage unavailable.",
            )
          }
        >
          Save private note
        </button>
        <p role="status">{status}</p>
      </section>
      <details className="reading-disclosure">
        <summary>Private dhikr counter</summary>
        <p>
          A post-prayer variant reported in{" "}
          <a
            className="text-link"
            href="https://sunnah.com/muslim:596a"
            target="_blank"
            rel="noopener noreferrer"
          >
            Sahih Muslim 596a ↗
          </a>
          : 33 / 33 / 34. Other sourced variants exist. These brief English
          glosses are not a full hadith translation.
        </p>
        <div className="filter-row">
          {phrases.map((p, i) => (
            <button
              key={p.transliteration}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setCount(0);
              }}
            >
              {p.transliteration}
            </button>
          ))}
        </div>
        <div className="dhikr-counter">
          <p lang="ar" dir="rtl">
            {phrase.arabic}
          </p>
          <h3>{phrase.transliteration}</h3>
          <p>{phrase.translation}</p>
          <button
            className="counter-button"
            onClick={() => setCount(Math.min(count + 1, phrase.count))}
            aria-label={`Count ${phrase.transliteration}`}
          >
            {count} / {phrase.count}
          </button>
          <button className="quiet-button" onClick={() => setCount(0)}>
            Reset this count
          </button>
          <p>
            {count === phrase.count
              ? "Count complete. Continue with the next phrase when you choose."
              : "Tap to count. No streaks, public scores or session tracking."}
          </p>
        </div>
      </details>
      <Link className="text-link" href="/settings">
        Privacy & local data controls →
      </Link>
    </>
  );
}
export function PrivacyControls() {
  const consent = useDemoValue("analytics-consent");
  const [status, setStatus] = useState("");
  return (
    <section className="home-section">
      <h2>Privacy & local data</h2>
      <p>
        Ask questions are processed on this device and are not stored as a
        history. Notes, glossary saves, journal, reading and recall records are
        private browser storage. Anyone with access to this browser profile may
        be able to read them.
      </p>
      <label className="privacy-choice">
        <input
          type="checkbox"
          checked={consent === "yes"}
          onChange={(e) => {
            setDemoValue("analytics-consent", e.target.checked ? "yes" : "");
            if (!e.target.checked)
              sessionStorage.removeItem("qalma-event-counts");
          }}
        />{" "}
        Allow local diagnostic event counts
      </label>
      <p className="demo-note">
        Off by default. Counts stay in this tab’s session storage; no analytics
        server is connected. No question text, subject identifiers, journal
        entries or donor information is collected.
      </p>
      <button
        className="button secondary"
        onClick={() => {
          if (
            !window.confirm(
              "Delete Qalma’s saved readings, notes, journal, glossary and recall data from this browser? This cannot be undone.",
            )
          )
            return;
          try {
            Object.keys(localStorage)
              .filter((k) => k.startsWith("qalma-demo:"))
              .forEach((k) => localStorage.removeItem(k));
            sessionStorage.removeItem("qalma-event-counts");
            window.dispatchEvent(new Event("qalma-demo-change"));
            setStatus("Qalma local data deleted.");
          } catch {
            setStatus("Browser storage unavailable.");
          }
        }}
      >
        Delete my local Qalma data
      </button>
      <p role="status">{status}</p>
    </section>
  );
}
