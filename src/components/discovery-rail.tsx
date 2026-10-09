import Link from "next/link";
import { topics, readingPaths, authors } from "@/lib/content/corpus";
export function SearchField({ id = "rail-search" }: { id?: string }) {
  return (
    <form action="/search" className="universal-search" role="search">
      <label className="sr-only" htmlFor={id}>
        Search Qalma
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search Qalma"
        required
      />
      <button aria-label="Search Qalma">↗</button>
    </form>
  );
}
export function DiscoveryRail() {
  return (
    <aside className="discovery-rail" aria-label="Discover Qalma">
      <SearchField />
      <section>
        <h2>Questions worth exploring</h2>
        {topics.slice(0, 3).map((t, i) => (
          <Link className="rail-topic" key={t.slug} href={`/explore/${t.slug}`}>
            <span>0{i + 1}</span>
            <div>
              {t.title}
              <small>{t.category} · Explore →</small>
            </div>
          </Link>
        ))}
        <p className="rail-caption">
          Editorial selection, not a popularity ranking.
        </p>
      </section>
      <section>
        <h2>Authors to follow</h2>
        {authors.slice(0, 3).map((a) => (
          <Link
            className="rail-collection"
            key={a.id}
            href={`/profile/${a.id}`}
          >
            {a.name}
            <small>Author of linked scholarship ↗</small>
          </Link>
        ))}
      </section>
      <section>
        <h2>Collections</h2>
        {readingPaths.slice(0, 2).map((c) => (
          <Link
            className="rail-collection"
            key={c.id}
            href={`/collections/${c.id}`}
          >
            {c.title}
            <small>{c.items.length} topics · Reading path</small>
          </Link>
        ))}
      </section>
      <section>
        <h2>Continue learning</h2>
        <Link className="text-link" href="/learn">
          Your reading paths →
        </Link>
        <Link className="rail-collection" href="/library">
          Review what you remember →
        </Link>
      </section>
      <section className="rail-give">
        <span className="eyebrow">FROM UNDERSTANDING TO CARE</span>
        <h3>The ethics of giving.</h3>
        <Link href="/give" className="text-link">
          Explore giving →
        </Link>
      </section>
    </aside>
  );
}
