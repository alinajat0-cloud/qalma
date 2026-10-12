"use client";
import { track } from "@/lib/privacy/analytics";
import { useState, useSyncExternalStore } from "react";
const event = "qalma-demo-change";
function subscribe(cb: () => void) {
  window.addEventListener(event, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(event, cb);
    window.removeEventListener("storage", cb);
  };
}
export function useDemoValue(key: string) {
  const fallback = "";
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(`qalma-demo:${key}`) ?? fallback;
      } catch {
        return "";
      }
    },
    () => fallback,
  );
}
export function setDemoValue(key: string, value: string) {
  try {
    if (key === "recall:v1") {
      const previous = JSON.parse(
        localStorage.getItem(`qalma-demo:${key}`) ?? "[]",
      );
      const next = JSON.parse(value);
      if (
        Array.isArray(previous) &&
        Array.isArray(next) &&
        next.some((q) => !previous.some((p) => p.id === q.id))
      )
        track("recall_item_created");
    }
    localStorage.setItem(`qalma-demo:${key}`, value);
    if (key.startsWith("Save:brief-") && value === "yes")
      track("article_saved");
    if (key.startsWith("Save:daily-") && value === "yes")
      track("daily_item_saved");
    if (key.startsWith("lesson:") && value === "done")
      track("article_completed");
    if (key.startsWith("highlight:")) track("highlight_created");
    window.dispatchEvent(new Event(event));
    return true;
  } catch {
    return false;
  }
}
export function DemoToggle({
  id,
  kind = "Save",
}: {
  id: string;
  kind?: "Save" | "Follow" | "Useful";
}) {
  const value = useDemoValue(`${kind}:${id}`);
  const [error, setError] = useState(false);
  const active = value === "yes";
  return (
    <span className="demo-toggle">
      <button
        className="quiet-button"
        aria-pressed={active}
        onClick={() =>
          setError(!setDemoValue(`${kind}:${id}`, active ? "" : "yes"))
        }
      >
        {active
          ? kind === "Save"
            ? "Saved"
            : kind === "Follow"
              ? "Following"
              : "Useful"
          : kind}
        {active ? " ✓" : " +"}
      </button>
      {error && <small role="status">Browser storage unavailable.</small>}
    </span>
  );
}
export function DemoNote() {
  return (
    <p className="demo-note">
      Source-linked editorial preview · Specialist review pending. Saves, notes,
      interests and follows stay in this browser. No community activity is
      simulated.
    </p>
  );
}
export function DemoEditor() {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [done, setDone] = useState(false);
  return (
    <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      <label>
        Display name
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setDone(false);
          }}
          required
          maxLength={60}
        />
      </label>
      <label>
        Bio
        <textarea
          value={bio}
          onChange={(e) => {
            setBio(e.target.value);
            setDone(false);
          }}
          maxLength={300}
        />
      </label>
      <button className="button secondary">Preview changes</button>
      {done && (
        <section className="context-panel" aria-live="polite">
          <span className="eyebrow">PROFILE PREVIEW</span>
          <h2>{name}</h2>
          <p>{bio}</p>
          <small>Only shown here. Nothing is saved or published.</small>
        </section>
      )}
    </form>
  );
}

function snapshot() {
  try {
    const values: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith("qalma-demo:"))
        values[k.slice(11)] = localStorage.getItem(k) ?? "";
    }
    return JSON.stringify(values);
  } catch {
    return "{}";
  }
}
export function useLocalState(): Record<string, string> {
  return JSON.parse(useSyncExternalStore(subscribe, snapshot, () => "{}"));
}
