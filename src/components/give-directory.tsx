"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { previewAppeals } from "@/lib/giving/appeals";
import {
  causeCategories,
  checkoutUrl,
  fundraiserFreshness,
  progressPercent,
  type Fundraiser,
} from "@/lib/giving/model";
import { track } from "@/lib/privacy/analytics";
export function GiveDirectory({
  initial,
  records = previewAppeals,
  today,
  preview = true,
}: {
  initial?: string;
  records?: Fundraiser[];
  today?: string;
  preview?: boolean;
}) {
  const [category, setCategory] = useState("All"),
    [region, setRegion] = useState(initial ?? "all");
  const date = today ? new Date(`${today}T12:00:00Z`) : new Date();
  const results = records.filter(
    (f) =>
      (category === "All" || f.category === category) &&
      (region === "all" || f.contextSlug === region),
  );
  return (
    <>
      {preview && (
        <p className="notice">
          Official source links checked. These preview records still require
          human editorial approval. No donation totals have been invented.
        </p>
      )}
      <div className="filter-row" aria-label="Cause categories">
        {["All", ...causeCategories].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <label>
        Location{" "}
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="all">All locations</option>
          <option value="sudan">Sudan</option>
          <option value="palestine">Gaza / State of Palestine</option>
        </select>
      </label>
      <div className="cause-grid">
        {results.map((f) => {
          const progress = progressPercent(f, date),
            fresh = fundraiserFreshness(f, date);
          return (
            <article className="cause-card" key={f.id}>
              {f.coverImage && (
                <figure>
                  <Image
                    src={f.coverImage}
                    alt={f.title}
                    width={700}
                    height={400}
                  />
                  <figcaption>{f.imageLicence}</figcaption>
                </figure>
              )}
              <span className="eyebrow">
                {f.category} · {f.location}
              </span>
              <h2>{f.title}</h2>
              <p>{f.summary}</p>
              <div className="organisation">
                <strong>{f.organizer}</strong>
                <span>
                  {fresh === "official_source_checked"
                    ? "Official source checked"
                    : "Verification needs refreshing"}
                </span>
              </div>
              <p className="demo-note">
                Last verified {f.lastVerified ?? "not yet"} ·{" "}
                {f.state === "published"
                  ? "Admin approved"
                  : "Editorial approval pending"}
              </p>
              {progress === null ? (
                <p className="muted">
                  Raised / target: not supplied. Check current details with the
                  provider.
                </p>
              ) : (
                <>
                  <p>
                    {f.currency} {f.amountRaised?.toLocaleString()} raised of{" "}
                    {f.target?.toLocaleString()} ·{" "}
                    {f.dataMode === "live"
                      ? "Provider feed"
                      : "Manually verified snapshot"}
                  </p>
                  <progress
                    max={100}
                    value={progress}
                    aria-label={`${f.title} fundraising progress`}
                  />
                </>
              )}
              <div className="button-row">
                <a
                  className="button secondary small"
                  href={checkoutUrl(f) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("donate_outbound_clicked")}
                >
                  {fresh === "official_source_checked"
                    ? "Donate with provider ↗"
                    : "Review current provider appeal ↗"}
                </a>
                {f.contextSlug && (
                  <Link
                    className="text-link"
                    href={`/context/${f.contextSlug}`}
                  >
                    Understand the context →
                  </Link>
                )}
              </div>
              <details className="moderation-details">
                <summary>Original source & verification</summary>
                <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {f.sourceUrl}
                </a>
                <p>{f.reviewNote}</p>
                <p>
                  Qalma verifies the destination, not every claim or
                  beneficiary. The provider controls allocation, checkout,
                  receipts and refunds.
                </p>
              </details>
            </article>
          );
        })}
      </div>
      {!results.length && (
        <p>
          No reviewed appeals match these filters. Try another category or
          return later.
        </p>
      )}
    </>
  );
}
