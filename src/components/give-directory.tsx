"use client";
import { useState } from "react";
import Link from "next/link";
import { causes, charityUrl } from "@/lib/demo";
export function GiveDirectory({ initial }: { initial?: string }) {
  const initialCategory =
    causes.find((c) => c.id === initial)?.category ?? "Featured Causes";
  const [category, setCategory] = useState(initialCategory);
  return (
    <>
      <div className="filter-row" aria-label="Giving categories">
        {["Featured Causes", ...causes.map((c) => c.category)].map((c) => (
          <button
            aria-pressed={category === c}
            key={c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="cause-grid">
        {causes
          .filter(
            (c) => category === "Featured Causes" || c.category === category,
          )
          .map((c) => (
            <article key={c.id} className="cause-card">
              <span className="eyebrow">
                {c.category.toUpperCase()} · {c.location}
              </span>
              <h2>{c.title}</h2>
              <p>{c.purpose}</p>
              <div className="organisation">
                <strong>Islamic Relief UK</strong>
                <span>Official organisation link checked</span>
              </div>
              <Link href={`/explore/${c.story}`} className="text-link">
                Explore the ethics of giving →
              </Link>
              <a
                href={charityUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button secondary small"
              >
                Visit giving directory ↗
              </a>
            </article>
          ))}
      </div>
      <p className="demo-note">
        Links checked 6 October 2026 against Islamic Relief UK’s official giving
        directory. This verifies the destination, not a Qalma assessment of
        impact or endorsement of a particular appeal. Choose a cause and review
        current details on the organisation’s website.
      </p>
    </>
  );
}
