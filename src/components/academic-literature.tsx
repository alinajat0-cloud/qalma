"use client";
import { useState } from "react";
import type { LiteratureResult } from "@/lib/academic/discovery";
export function AcademicLiterature({ topic }: { topic: string }) {
  const [result, setResult] = useState<LiteratureResult | null>(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/literature?topic=${encodeURIComponent(topic)}`,
      );
      if (!res.ok) throw new Error();
      setResult(await res.json());
    } catch {
      setError(
        "Discovery is unavailable right now. Your curated sources remain available above.",
      );
    } finally {
      setLoading(false);
    }
  }
  const works = [...(result?.works ?? [])]
    .filter((w) => filter !== "Open access" || w.openAccess === true)
    .filter(
      (w) =>
        filter !== "Introductory" ||
        /introduction|overview|review|handbook|companion/i.test(w.title),
    )
    .sort((a, b) =>
      filter === "Recent"
        ? (b.year ?? 0) - (a.year ?? 0)
        : filter === "Highly cited"
          ? (b.citations ?? -1) - (a.citations ?? -1)
          : 0,
    );
  return (
    <section className="academic-literature home-section">
      <span className="eyebrow">SCHOLARLY DISCOVERY</span>
      <h2>Academic literature</h2>
      <p className="muted">
        Explore bibliographic records from OpenAlex, Crossref and DOAJ. Citation
        counts describe scholarly use, not religious authority.
      </p>
      {!result && (
        <button className="button secondary" disabled={loading} onClick={load}>
          {loading ? "Searching catalogues…" : "Find academic literature →"}
        </button>
      )}
      <p role="status">{error}</p>
      {result && (
        <>
          <div className="filter-row">
            {[
              "All",
              "Introductory",
              "Highly cited",
              "Recent",
              "Open access",
            ].map((f) => (
              <button
                key={f}
                aria-pressed={f === filter}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="demo-note">
            {result.providers.map((p) => `${p.name}: ${p.status}`).join(" · ")}.
            Discovery metadata has not been editorially reviewed.
          </p>
          <p role="status">
            {works.length} matching records
            {filter === "Introductory"
              ? " · introductory titles and reviews"
              : ""}
          </p>
          {works.map((w) => (
            <article className="academic-record" key={w.id}>
              <span className="eyebrow">RESEARCH · {w.provider}</span>
              <h3>
                <a href={w.url} target="_blank" rel="noopener noreferrer">
                  {w.title} ↗
                </a>
              </h3>
              <p>
                {w.authors.slice(0, 3).join(", ") || "Author not supplied"} ·{" "}
                {w.year ?? "Date unknown"}
              </p>
              <small>
                {w.publication} ·{" "}
                {w.openAccess === true
                  ? "Open access"
                  : w.openAccess === false
                    ? "Access may be restricted"
                    : "Access unconfirmed"}
              </small>
              <details>
                <summary>Record details</summary>
                <p>DOI: {w.doi ?? "Not supplied"}</p>
                <p>
                  Licence: {w.licence ?? "Not supplied"} · Citations:{" "}
                  {w.citations ?? "Not supplied"}
                </p>
                {w.openAlexId && (
                  <a
                    href={w.openAlexId}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    OpenAlex record ↗
                  </a>
                )}
                {w.fullTextUrl && (
                  <p>
                    <a
                      href={w.fullTextUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Publisher / repository open-access text ↗
                    </a>
                  </p>
                )}
                <p>
                  {w.abstract ??
                    "Abstract omitted where reuse permission is unconfirmed. Qalma does not copy the paper."}
                </p>
              </details>
            </article>
          ))}
          {!works.length && (
            <p>
              No records for this filter. Try another filter or return to the
              curated sources.
            </p>
          )}
          <button className="quiet-button" disabled={loading} onClick={load}>
            {loading ? "Refreshing…" : "Refresh discovery"}
          </button>
        </>
      )}
    </section>
  );
}
