"use client";
import { useEffect, useState } from "react";
import type { ReviewCandidate } from "@/lib/agents/ingestion-agent";
import { schools, traditions } from "@/lib/knowledge/types";
import type { KnowledgeSource } from "@/lib/knowledge/types";
type Row = {
  id: string;
  kind: string;
  data: ReviewCandidate & { title?: string };
  state: string;
  revision: number;
  discovery_reason: string;
};
export function SourceReview() {
  const [rows, setRows] = useState<Row[]>([]),
    [message, setMessage] = useState("Loading review queue…"),
    [query, setQuery] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false);
  async function load() {
    const r = await fetch("/api/editorial", { cache: "no-store" });
    const data = await r.json();
    if (!r.ok) setMessage(data.error);
    else {
      setRows(data.records);
      setMessage(
        data.records.length ? "" : "No material is waiting for review.",
      );
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/editorial", { cache: "no-store", signal: controller.signal })
      .then(async (r) => {
        const data = await r.json();
        if (controller.signal.aborted) return;
        if (!r.ok) setMessage(data.error);
        else {
          setRows(data.records);
          setMessage(
            data.records.length ? "" : "No material is waiting for review.",
          );
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setMessage("The review queue is unavailable. Please retry later.");
      });
    return () => controller.abort();
  }, []);
  async function act(input: unknown) {
    setBusy(true);
    try {
      const r = await fetch("/api/editorial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      await load();
      setMessage("Saved. Nothing was published.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p>
        Review attribution, relevance and reuse rights before approving
        anything. Approval does not publish it.
      </p>
      <label>
        Research topic
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={160}
        />
      </label>
      <div className="button-row">
        <button
          className="button secondary"
          disabled={busy || query.trim().length < 3}
          onClick={() => act({ action: "discover", query })}
        >
          Find sources
        </button>
        <button
          className="button secondary"
          disabled={busy || query.trim().length < 3}
          onClick={() => act({ action: "draft", query })}
        >
          Prepare article draft
        </button>
        <button
          className="button secondary"
          disabled={busy || query.trim().length < 3}
          onClick={() => act({ action: "glossary", query })}
        >
          Prepare glossary draft
        </button>
      </div>
      <p role="status">{message}</p>
      <label>
        Review note
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={2000}
          placeholder="Explain what you checked (at least 20 characters)."
        />
      </label>
      {rows.map((row) => {
        const s = row.data.source;
        return (
          <article className="source-review-card" key={row.id}>
            <small>
              {row.kind} · {row.state}
            </small>
            <h2>{s?.title ?? row.data.title}</h2>
            {s && (
              <>
                <p>
                  {s.author} · {s.publication} · {s.year ?? "Date not recorded"}
                </p>
                <p>
                  {s.source_type} · {s.topics.join(", ")}
                </p>
                <p>
                  School: {s.school.join(", ") || "Unattributed"} · Tradition:{" "}
                  {s.tradition.join(", ") || "Unattributed"}
                </p>
                <p>
                  Open access:{" "}
                  {s.open_access === null
                    ? "Unknown"
                    : s.open_access
                      ? "Yes"
                      : "No"}{" "}
                  · Licence: {s.licence}
                </p>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  Open original
                </a>
              </>
            )}
            <p>Discovered for: {row.discovery_reason}</p>
            {s && (
              <TagEditor
                key={`${row.id}:${row.revision}`}
                source={s}
                busy={busy}
                save={(tags) =>
                  act({
                    action: "tags",
                    id: row.id,
                    revision: row.revision,
                    ...tags,
                  })
                }
              />
            )}
            <details>
              <summary>Review evidence and flags</summary>
              <pre className="review-json">
                {JSON.stringify(row.data, null, 2)}
              </pre>
            </details>
            <div className="button-row">
              <button
                className="button secondary"
                disabled={
                  busy ||
                  row.state !== "needs_review" ||
                  note.trim().length < 20
                }
                onClick={() =>
                  act({
                    action: "approve",
                    id: row.id,
                    revision: row.revision,
                    note,
                  })
                }
              >
                Approve
              </button>
              <button
                className="quiet-button"
                disabled={
                  busy ||
                  row.state !== "needs_review" ||
                  note.trim().length < 20
                }
                onClick={() =>
                  act({
                    action: "reject",
                    id: row.id,
                    revision: row.revision,
                    note,
                  })
                }
              >
                Reject
              </button>
            </div>
          </article>
        );
      })}
    </>
  );
}

function TagEditor({
  source,
  busy,
  save,
}: {
  source: KnowledgeSource;
  busy: boolean;
  save: (tags: {
    school: string[];
    tradition: string[];
    topics: string[];
  }) => void;
}) {
  const [school, setSchool] = useState(source.school),
    [tradition, setTradition] = useState(source.tradition),
    [topics, setTopics] = useState(source.topics.join(", "));
  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((s) => s !== value) : [...list, value];
  return (
    <details className="tag-editor">
      <summary>Edit tags</summary>
      <fieldset>
        <legend>School</legend>
        {schools.map((s) => (
          <label key={s}>
            <input
              type="checkbox"
              checked={school.includes(s)}
              onChange={() => setSchool(toggle(school, s))}
            />
            {s}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Tradition</legend>
        {traditions.map((s) => (
          <label key={s}>
            <input
              type="checkbox"
              checked={tradition.includes(s)}
              onChange={() => setTradition(toggle(tradition, s))}
            />
            {s}
          </label>
        ))}
      </fieldset>
      <label>
        Topics, separated by commas
        <input
          value={topics}
          onChange={(e) => setTopics(e.target.value)}
          maxLength={1000}
        />
      </label>
      <button
        className="button secondary"
        disabled={busy}
        onClick={() =>
          save({
            school,
            tradition,
            topics: topics
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          })
        }
      >
        Save tags · return to review
      </button>
    </details>
  );
}
