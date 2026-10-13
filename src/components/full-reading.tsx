import Link from "next/link";
import { TermText } from "./glossary";
import { getSources } from "@/lib/content/corpus";
import { findTerm } from "@/lib/learning/glossary";
import type { ReadingEdition } from "@/lib/reading/types";
export function FullReading({ reading }: { reading: ReadingEdition }) {
  return (
    <div id="full-reading" className="full-reading article-prose">
      <span className="eyebrow">
        {reading.mode === "qalma-edition"
          ? "Qalma reading edition"
          : "Full hosted reading"}
      </span>
      <h2>Read the full explanation</h2>
      <p>
        <TermText text={reading.introduction} />
      </p>
      {reading.sections.map((s, i) => (
        <section key={s.id} id={`reading-${s.id}`} className="reading-section">
          <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
          <h2>{s.title}</h2>
          <h3>What the sources argue</h3>
          <p>
            <TermText text={s.authorArgument} />
          </p>
          <h3>In simple terms</h3>
          <p>
            <TermText text={s.explanation} />
          </p>
          <h3>Why it matters</h3>
          <p>
            <TermText text={s.why} />
          </p>
          <div className="citation-links">
            {getSources(s.sourceIds).map((c) => (
              <Link key={c.id} href={`/sources/${c.id}`}>
                {c.author} · {c.title} ↗
              </Link>
            ))}
          </div>
        </section>
      ))}
      <section className="reading-section">
        <h2>Key arguments to take with you</h2>
        <ul>
          {reading.sections.map((s) => (
            <li key={s.id}>
              <TermText text={s.concepts[0].statement} />
            </li>
          ))}
        </ul>
      </section>
      <section className="reading-section">
        <h2>Key terms</h2>
        <div className="button-row">
          {reading.terms
            .filter((id) => findTerm(id))
            .map((id) => (
              <TermText key={id} text={findTerm(id)!.title} />
            ))}
        </div>
      </section>
      {reading.quote && (
        <figure>
          <blockquote>{reading.quote.text}</blockquote>
          <figcaption>
            <Link href={`/sources/${reading.quote.sourceId}`}>
              {reading.quote.attribution}
            </Link>
          </figcaption>
        </figure>
      )}
      <section className="reading-section">
        <h2>Where interpretations differ</h2>
        <p>
          <TermText text={reading.disagreements} />
        </p>
        <h3>Bringing it together</h3>
        <p>
          <TermText text={reading.conclusion} />
        </p>
      </section>
      <details className="reading-disclosure">
        <summary>About this reading · source context & rights</summary>
        <p>
          {reading.author} · {reading.published}
        </p>
        <p>{reading.rights.note}</p>
        <p>{reading.rights.licence}</p>
        <p>
          Each section distinguishes the referenced claim from Qalma’s original
          explanation and learning examples. Open the linked source for its
          complete argument and publication details.
        </p>
      </details>
    </div>
  );
}
