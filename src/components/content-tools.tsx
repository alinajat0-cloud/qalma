"use client";
import { useRef, useState, useId } from "react";
import { privateCollection } from "@/lib/content/corpus";
const collections = [privateCollection];
import { setDemoValue, useDemoValue } from "./demo-actions";
export function CollectionPicker({ item }: { item: string }) {
  const [selected, setSelected] = useState(collections[0].id);
  const [state, setState] = useState("");
  return (
    <details className="inline-tools">
      <summary>Add to collection</summary>
      <label>
        Choose your private collection
        <select
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setState("");
          }}
        >
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      <button
        className="quiet-button"
        onClick={() =>
          setState(
            setDemoValue(`collection-item:${selected}:${item}`, "yes")
              ? "Added in this browser."
              : "Browser storage unavailable.",
          )
        }
      >
        Add →
      </button>
      <p role="status">{state}</p>
    </details>
  );
}
export function PrivateNote({ id }: { id: string }) {
  const saved = useDemoValue(`note:${id}`);
  const [note, setNote] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  return (
    <details className="inline-tools">
      <summary>Add note</summary>
      <label>
        Private note
        <textarea
          value={note ?? saved}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1500}
          rows={3}
        />
      </label>
      <button
        className="quiet-button"
        onClick={() =>
          setStatus(
            setDemoValue(`note:${id}`, note ?? saved)
              ? "Saved only in this browser."
              : "Browser storage unavailable.",
          )
        }
      >
        Save note
      </button>
      <p role="status">{status}</p>
    </details>
  );
}
export function ReportControl() {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [sent, setSent] = useState(false);
  return (
    <>
      <button
        className="quiet-button report-button"
        onClick={() => {
          setSent(false);
          dialog.current?.showModal();
        }}
      >
        Report / suggest correction
      </button>
      <dialog ref={dialog} className="composer-dialog" aria-labelledby={id}>
        <div className="dialog-top">
          <h2 id={id}>Help keep discussion thoughtful.</h2>
          <button
            className="quiet-button"
            onClick={() => dialog.current?.close()}
            aria-label="Close report"
          >
            Close ×
          </button>
        </div>
        {sent ? (
          <p role="status">
            Demo report prepared. Nothing was sent to a moderation team. Real
            reporting and correction review are not enabled in this preview.
          </p>
        ) : (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <label>
              Reason
              <select required>
                <option>Source or factual correction</option>
                <option>Takfir / sectarian targeting</option>
                <option>Harassment or dogpiling</option>
                <option>Privacy concern</option>
                <option>Other concern</option>
              </select>
            </label>
            <label>
              Context
              <textarea rows={4} required maxLength={1500} />
            </label>
            <p className="demo-note">
              Do not include private personal information. Reports are never
              posted as public replies.
            </p>
            <button className="button secondary">Preview report</button>
          </form>
        )}
      </dialog>
    </>
  );
}
