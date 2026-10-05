"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="error-page">
      <span className="eyebrow">A MOMENTARY INTERRUPTION</span>
      <h1>Let’s try that again.</h1>
      <p>We couldn’t load this page. Your work has not been changed.</p>
      <button onClick={reset} className="button primary">
        Try again
      </button>
    </main>
  );
}
