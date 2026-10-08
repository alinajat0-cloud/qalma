import Link from "next/link";
export function HomeContinue() {
  return (
    <section className="compact-learning">
      <h2>Read. Recall. Return.</h2>
      <p>Choose a source-backed reading path at your own pace.</p>
      <Link href="/learn" className="text-link">
        Start learning →
      </Link>
    </section>
  );
}
