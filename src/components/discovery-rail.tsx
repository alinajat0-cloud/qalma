import Link from "next/link";
import { authors } from "@/lib/content/corpus";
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
    <aside className="discovery-rail" aria-label="Learning tools">
      <SearchField />
      <section>
        <h2>Your learning</h2>
        <Link href="/learn" className="rail-collection">
          Continue reading & review →
        </Link>
        <Link href="/library" className="rail-collection">
          Saved readings & notes →
        </Link>
        <Link href="/glossary" className="rail-collection">
          Look up a term →
        </Link>
      </section>
      <section>
        <h2>Scholarship to explore</h2>
        {authors.slice(0, 2).map((a) => (
          <Link
            className="rail-collection"
            key={a.id}
            href={`/profile/${a.id}`}
          >
            {a.name}
            <small>Author directory · linked publications</small>
          </Link>
        ))}
      </section>
    </aside>
  );
}
