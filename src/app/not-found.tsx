import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="error-page">
      <span className="eyebrow">PAGE NOT FOUND</span>
      <h1>A thread we couldn’t find.</h1>
      <p>This page may have moved, or this idea may not have a page yet.</p>
      <Link href="/home" className="button primary">
        Return to the reading room
      </Link>
    </main>
  );
}
