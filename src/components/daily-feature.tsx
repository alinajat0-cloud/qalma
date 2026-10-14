"use client";
import Link from "next/link";
import { useState } from "react";
import { dailyForDate } from "@/lib/learning/daily";
import { glossary } from "@/lib/learning/glossary";
import { briefs } from "@/lib/content/corpus";
import {
  createRecall,
  createTermRecall,
  parseRecall,
} from "@/lib/recall/engine";
import { DemoToggle, setDemoValue, useDemoValue } from "./demo-actions";
import { CulturalImage } from "./cultural-image";
export function DailyFeature({ date }: { date: string }) {
  const item = dailyForDate(date);
  const stored = parseRecall(useDemoValue("recall:v1"));
  const [status, setStatus] = useState("");
  const term =
    "term" in item ? glossary.find((t) => t.id === item.term) : undefined;
  return (
    <section className="daily-feature" aria-label="Today on Qalma">
      <div className="section-heading">
        <span className="eyebrow">TODAY ON QALMA</span>
        <small>{date} · Daily editorial selection</small>
      </div>
      <span className="daily-type">{item.type}</span>
      <h2>{item.title}</h2>
      <p>{item.context}</p>
      {term && (
        <div className="daily-definition">
          <small>
            ROOT <span lang="ar">{term.root}</span> · {term.literal}
          </small>
          <p>{term.meaning}</p>
        </div>
      )}
      {"imageTopic" in item && item.imageTopic && (
        <CulturalImage topic={item.imageTopic} compact />
      )}
      <p className="muted">{item.why}</p>
      {"objectDetails" in item && item.objectDetails && (
        <dl className="daily-object-details">
          {item.objectDetails.map((detail) => (
            <div key={detail.label}>
              <dt>{detail.label}</dt>
              <dd>{detail.text}</dd>
            </div>
          ))}
        </dl>
      )}
      <small className="source-status">{item.source}</small>
      <div className="button-row">
        <Link className="button primary small" href={item.href}>
          Learn more →
        </Link>
        <DemoToggle id={`daily-${item.id}`} />
        <button
          className="quiet-button"
          onClick={() => {
            const added = term
              ? createTermRecall(term)
              : createRecall(briefs.find((b) => b.id === item.brief)!).slice(
                  0,
                  1,
                );
            const map = new Map(stored.map((q) => [q.id, q]));
            added.forEach((q) => {
              if (!map.has(q.id)) map.set(q.id, q);
            });
            setStatus(
              setDemoValue("recall:v1", JSON.stringify([...map.values()]))
                ? "Added to Learn → Ready to review."
                : "Storage unavailable.",
            );
          }}
        >
          {item.type === "Object of the day"
            ? "Recall related reading"
            : "Add to recall"}
        </button>
      </div>
      <p role="status">{status}</p>
    </section>
  );
}
