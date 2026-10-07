"use client";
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
  const fallback =
    key === "Follow:mariam" || key === "Follow:yusuf" ? "yes" : "";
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
    localStorage.setItem(`qalma-demo:${key}`, value);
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
      Design preview · People, activity and counts are fictional. Your demo
      saves and follows stay in this browser.
    </p>
  );
}
export function DemoEditor() {
  const [name, setName] = useState("Ali");
  const [bio, setBio] = useState(
    "Following the connections between the books we read and the lives we lead.",
  );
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
