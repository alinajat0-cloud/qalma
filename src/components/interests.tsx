"use client";
import Link from "next/link";
import { useState } from "react";
import { topics } from "@/lib/content/corpus";
import { DemoToggle, setDemoValue, useDemoValue } from "./demo-actions";
export const interests = [
  "Qur’an",
  "Hadith",
  "History",
  "Theology",
  "Law",
  "Philosophy",
  "Spirituality",
  "Contemporary Issues",
  "Islam & Science",
  "Civilisation",
];
export function parseInterests(value: string): string[] {
  try {
    const a: unknown = JSON.parse(value);
    return Array.isArray(a)
      ? a.filter(
          (v): v is string => typeof v === "string" && interests.includes(v),
        )
      : [];
  } catch {
    return [];
  }
}
function Interest({ name }: { name: string }) {
  const value = useDemoValue("interests");
  const selected = parseInterests(value);
  return (
    <button
      className="interest-chip"
      aria-pressed={selected.includes(name)}
      onClick={() =>
        setDemoValue(
          "interests",
          JSON.stringify(
            selected.includes(name)
              ? selected.filter((s) => s !== name)
              : [...selected, name],
          ),
        )
      }
    >
      {name}
    </button>
  );
}
export function Interests({ expanded = false }: { expanded?: boolean }) {
  const value = useDemoValue("interests");
  const selected = parseInterests(value);
  const [open, setOpen] = useState(false);
  return (
    <details
      className="interest-panel"
      open={expanded || open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>
        Make room for your interests{" "}
        <small>
          {selected.length
            ? `${selected.length} selected · edit`
            : "Choose a starting point"}
        </small>
      </summary>
      <p>
        Choose what draws you in. Your feed changes immediately; your interests
        stay in this browser.
      </p>
      <div className="filter-row">
        {interests.map((name) => (
          <Interest name={name} key={name} />
        ))}
      </div>
      {selected.length > 0 && (
        <div className="interest-recommendations">
          <span className="eyebrow">SAVE YOUR FIRST TOPIC</span>
          {topics
            .filter((t) => selected.includes(t.category))
            .slice(0, 3)
            .map((t) => (
              <div key={t.slug} className="rail-writer">
                <Link href={`/explore/${t.slug}`}>{t.title}</Link>
                <DemoToggle id={`topic-${t.slug}`} />
                <DemoToggle id={`topic-${t.slug}`} kind="Follow" />
              </div>
            ))}
          <Link href="/collections/understand" className="text-link">
            Your private collection: Things I want to understand →
          </Link>
        </div>
      )}
    </details>
  );
}
