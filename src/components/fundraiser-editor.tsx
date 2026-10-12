"use client";
import { useState } from "react";
import { importKnownAppeal, previewAppeals } from "@/lib/giving/appeals";
import {
  fundraiserSchema,
  providerForUrl,
  type Fundraiser,
  causeCategories,
} from "@/lib/giving/model";
import { setDemoValue, useDemoValue } from "./demo-actions";
export function FundraiserEditor() {
  const [url, setUrl] = useState(""),
    [record, setRecord] = useState<Fundraiser>({
      ...previewAppeals[0],
      id: "new-appeal",
      state: "draft",
      verification: "unverified",
      lastVerified: null,
      reviewNote: "",
    }),
    [status, setStatus] = useState("");
  const saved = useDemoValue("admin:fundraiser-draft");
  function field(key: keyof Fundraiser, value: unknown) {
    setRecord({ ...record, [key]: value });
  }
  async function send(action: string) {
    const parsed = fundraiserSchema.safeParse(record);
    if (!parsed.success) {
      setStatus(parsed.error.issues[0].message);
      return;
    }
    try {
      const response = await fetch("/api/admin/fundraisers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, record }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error);
        return;
      }
      setRecord(data.record);
      setStatus(
        `Server record ${data.record.state}; revision ${data.record.revision}.`,
      );
    } catch {
      setStatus("Server unavailable. Save the draft locally instead.");
    }
  }
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">EDITOR WORKSPACE</span>
        <h1>Prepare an appeal for review.</h1>
        <p>
          Draft → source verification → admin approval → publication. Local
          drafts are private to this browser and never appear in Give.
        </p>
      </header>
      <section className="context-panel">
        <label>
          Original fundraiser URL
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
          />
        </label>
        <button
          className="button secondary"
          onClick={() => {
            const known = importKnownAppeal(url);
            if (known) {
              setRecord(known);
              setStatus(
                "Previously checked source metadata imported as an unverified draft. Recheck before approval.",
              );
            } else {
              const provider = providerForUrl(url);
              if (provider)
                setRecord({
                  ...record,
                  sourceUrl: url,
                  provider,
                  state: "draft",
                  verification: "unverified",
                  lastVerified: null,
                });
              setStatus(
                provider
                  ? "Automatic import is unavailable for this URL. Enter and verify metadata manually."
                  : "This provider is not allowlisted. An administrator must review the provider before it can be added.",
              );
            }
          }}
        >
          Import available metadata
        </button>
        <p className="demo-note">
          No arbitrary web scraping. Only previously checked provider metadata
          is available here; other approved-provider URLs use manual entry.
        </p>
      </section>
      <div className="form-stack">
        {(
          [
            ["id", "Record ID"],
            ["title", "Title"],
            ["organizer", "Organiser"],
            ["location", "Location"],
            ["sourceUrl", "Original source URL"],
            ["provider", "Provider"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              value={record[key]}
              onChange={(e) => field(key, e.target.value)}
              maxLength={300}
            />
          </label>
        ))}
        <label>
          Organiser type
          <select
            value={record.organizerType}
            onChange={(e) => field("organizerType", e.target.value)}
          >
            <option value="organisation">Organisation</option>
            <option value="person">Person</option>
          </select>
        </label>
        <label>
          Reviewed local image path (optional)
          <input
            value={record.coverImage ?? ""}
            onChange={(e) => field("coverImage", e.target.value || null)}
            placeholder="/images/approved-appeal.webp"
          />
        </label>
        <label>
          Image licence / source (required when illustrated)
          <input
            value={record.imageLicence ?? ""}
            onChange={(e) => field("imageLicence", e.target.value || null)}
          />
        </label>
        <label>
          End date (optional)
          <input
            type="date"
            value={record.endDate ?? ""}
            onChange={(e) => field("endDate", e.target.value || null)}
          />
        </label>
        <label>
          Beneficiary context (optional, no private personal data)
          <textarea
            maxLength={500}
            value={record.beneficiaryBio ?? ""}
            onChange={(e) => field("beneficiaryBio", e.target.value || null)}
          />
        </label>
        <label>
          Qalma summary
          <textarea
            value={record.summary}
            onChange={(e) => field("summary", e.target.value)}
            maxLength={700}
          />
        </label>
        <label>
          Cause category
          <select
            value={record.category}
            onChange={(e) => field("category", e.target.value)}
          >
            {causeCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div className="form-pair">
          <label>
            Raised (leave empty if unknown)
            <input
              type="number"
              min="0"
              value={record.amountRaised ?? ""}
              onChange={(e) =>
                field(
                  "amountRaised",
                  e.target.value ? Number(e.target.value) : null,
                )
              }
            />
          </label>
          <label>
            Target (leave empty if unknown)
            <input
              type="number"
              min="1"
              value={record.target ?? ""}
              onChange={(e) =>
                field("target", e.target.value ? Number(e.target.value) : null)
              }
            />
          </label>
        </div>
        <label>
          Amount status
          <select
            value={record.dataMode}
            onChange={(e) => field("dataMode", e.target.value)}
          >
            <option value="unknown">Not supplied</option>
            <option value="manual">Manually verified snapshot</option>
          </select>
        </label>
        <label>
          Currency
          <select
            value={record.currency}
            onChange={(e) => field("currency", e.target.value)}
          >
            {["GBP", "USD", "EUR"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Last verified
          <input
            type="date"
            value={record.lastVerified ?? ""}
            onChange={(e) => field("lastVerified", e.target.value || null)}
          />
        </label>
        <label>
          Source verification
          <select
            value={record.verification}
            onChange={(e) => field("verification", e.target.value)}
          >
            <option value="unverified">Unverified</option>
            <option value="official_source_checked">
              Official source checked
            </option>
            <option value="needs_review">Needs review</option>
          </select>
        </label>
        <label>
          Related context
          <select
            value={record.contextSlug ?? ""}
            onChange={(e) => field("contextSlug", e.target.value || null)}
          >
            <option value="">None</option>
            <option value="sudan">Sudan</option>
            <option value="palestine">Palestine</option>
          </select>
        </label>
        <label>
          Verification / revision note
          <textarea
            value={record.reviewNote}
            onChange={(e) => field("reviewNote", e.target.value)}
            placeholder="What was checked, where, and what changed?"
            maxLength={1000}
          />
        </label>
      </div>
      <div className="button-row">
        <button
          className="button secondary"
          onClick={() => {
            const parsed = fundraiserSchema.safeParse(record);
            setStatus(
              parsed.success
                ? setDemoValue(
                    "admin:fundraiser-draft",
                    JSON.stringify({ ...parsed.data, state: "draft" }),
                  )
                  ? "Private draft saved. Not published."
                  : "Storage unavailable."
                : parsed.error.issues[0].message,
            );
          }}
        >
          Save local draft
        </button>
        {saved && (
          <button
            className="quiet-button"
            onClick={() => {
              try {
                const parsed = fundraiserSchema.safeParse(JSON.parse(saved));
                if (parsed.success) setRecord(parsed.data);
                else setStatus("Saved draft is invalid.");
              } catch {
                setStatus("Saved draft cannot be read.");
              }
            }}
          >
            Restore local draft
          </button>
        )}
      </div>
      <details className="reading-disclosure">
        <summary>Authenticated admin workflow</summary>
        <p>
          Requires configured Supabase, the reviewed migration and a
          server-assigned admin role. Browser state cannot grant approval.
          Current state: {record.state}, revision {record.revision}.
        </p>
        <div className="filter-row">
          {["save", "submit", "approve", "publish", "withdraw"].map(
            (action) => (
              <button key={action} onClick={() => send(action)}>
                {action}
              </button>
            ),
          )}
          <button
            onClick={async () => {
              try {
                const response = await fetch("/api/admin/fundraisers");
                const data = await response.json();
                if (!response.ok) setStatus(data.error);
                else {
                  const found = data.records.find(
                    (r: Fundraiser) => r.id === record.id,
                  );
                  if (found) setRecord(found);
                  setStatus(
                    found
                      ? "Server record loaded."
                      : "No server record with this ID.",
                  );
                }
              } catch {
                setStatus("Server unavailable.");
              }
            }}
          >
            Reload server record
          </button>
        </div>
      </details>
      <p role="status">{status}</p>
    </>
  );
}
