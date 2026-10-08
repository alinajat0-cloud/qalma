"use client";
import { useRef, useState, useId } from "react";
import { isSafeSource, needsSource } from "@/lib/discovery";
export function CreateFlow({
  compact = false,
  initialTitle = "",
  initialSource = "",
  discussion = false,
}: {
  compact?: boolean;
  initialTitle?: string;
  initialSource?: string;
  discussion?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [kind, setKind] = useState(discussion ? "Start discussion" : "");
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState("");
  const [classification, setClassification] = useState("reflection");
  const [source, setSource] = useState(initialSource);
  const [replies, setReplies] = useState("Replies closed");
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  const claim = needsSource(classification, body);
  return (
    <>
      <button
        className={`button primary create-trigger ${compact ? "create-compact" : ""}`}
        onClick={() => dialog.current?.showModal()}
      >
        {discussion ? "Start discussion" : "+ Create"}
      </button>
      <dialog
        ref={dialog}
        className="composer-dialog"
        aria-labelledby={titleId}
      >
        <div className="dialog-top">
          <span className="eyebrow">CREATE · PRIVATE DEMO DRAFT</span>
          <button
            className="quiet-button"
            onClick={() => dialog.current?.close()}
            aria-label="Close composer"
          >
            Close ×
          </button>
        </div>
        <h2 id={titleId}>{kind || "What would you like to share?"}</h2>
        {!kind ? (
          <div className="composer-menu">
            {[
              "Start discussion",
              "Write essay",
              "Create collection",
              "Share reflection",
            ].map((k, i) => (
              <button
                key={k}
                onClick={() => {
                  setKind(k);
                  setPreview(false);
                }}
              >
                <span>{["↗", "✎", "☷", "◌"][i]}</span>
                <div>
                  {k}
                  <small>
                    {
                      [
                        "Open a considered conversation",
                        "Develop an idea with context",
                        "Bring a reading list together",
                        "Share something you are thinking about",
                      ][i]
                    }
                  </small>
                </div>
                <span>→</span>
              </button>
            ))}
          </div>
        ) : preview ? (
          <section className="draft-preview" aria-live="polite">
            <span className="source-status">
              {classification === "claim"
                ? "Community claim · Source unverified"
                : "Community reflection"}
            </span>
            <h3>{title}</h3>
            <p>{body}</p>
            {source && <p>Reference: {source}</p>}
            <p className="demo-note">
              Replies: {replies}. Moderation: review required. Private preview
              only — nothing has been published or submitted.
            </p>
            <button
              className="button secondary"
              onClick={() => setPreview(false)}
            >
              Edit draft
            </button>
          </section>
        ) : (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              if (source && !isSafeSource(source)) {
                setError(
                  "Use an HTTPS source URL without embedded credentials.",
                );
                return;
              }
              if (claim && !source) {
                setError(
                  "Add a source, or explicitly label this draft as a reflection below.",
                );
                return;
              }
              setPreview(true);
            }}
          >
            <button
              type="button"
              className="quiet-button text-link"
              onClick={() => setKind("")}
            >
              ← Choose content type
            </button>
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={140}
              />
            </label>
            <label>
              {kind === "Create collection"
                ? "Description and reading list"
                : "Your words"}
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                minLength={10}
                rows={5}
                maxLength={6000}
              />
            </label>
            <label>
              How should readers understand this?
              <select
                value={classification}
                onChange={(e) => setClassification(e.target.value)}
              >
                <option value="reflection">
                  Personal reflection / question
                </option>
                <option value="claim">Factual or religious claim</option>
              </select>
            </label>
            {claim && (
              <div className="source-prompt">
                <strong>
                  You’re making a religious or factual claim. Add a source?
                </strong>
                <p>
                  A reference helps readers check context. It does not
                  automatically verify a claim.
                </p>
                <button
                  type="button"
                  className="quiet-button"
                  disabled={!title.trim() || body.trim().length < 10}
                  onClick={() => {
                    setClassification("reflection");
                    setError("");
                    setPreview(true);
                  }}
                >
                  Preview as reflection instead
                </button>
              </div>
            )}
            <label>
              Source URL {claim ? "" : "(optional)"}
              <input
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="https://…"
              />
            </label>
            <label>
              Who could reply?
              <select
                value={replies}
                onChange={(e) => setReplies(e.target.value)}
              >
                <option>People I follow</option>
                <option>Everyone</option>
                <option>Replies closed</option>
              </select>
            </label>
            <p className="composer-ethics">
              Discuss ideas with care. No takfir, harassment, dogpiling, or
              calls to target a person. Separate source text from
              interpretation; corrections should remain visible.
            </p>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <button className="button primary">Preview draft →</button>
            <small className="muted">
              Nothing leaves this page. No real publishing or automated
              moderation.
            </small>
          </form>
        )}
      </dialog>
    </>
  );
}
