import Link from "next/link";
import { people, collections } from "@/lib/demo";
import { Byline } from "./community-ui";
import { DemoToggle } from "./demo-actions";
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
        <h2>Popular this week</h2>
        {[
          ["Free Will & Qadr", "free-will-qadr"],
          ["Women in Islam", "women-in-islam"],
          ["Al-Andalus", "al-andalus"],
        ].map(([label, slug], i) => (
          <Link className="rail-topic" key={slug} href={`/explore/${slug}`}>
            <span>0{i + 1}</span>
            <div>
              {label}
              <small>Explore topic →</small>
            </div>
          </Link>
        ))}
        <p className="rail-caption">
          Illustrative reader interest, not religious authority.
        </p>
      </section>
      <section>
        <h2>Writers to follow</h2>
        {people.slice(1, 4).map((p) => (
          <div className="rail-writer" key={p.id}>
            <Byline id={p.id} detail={p.interest} />
            <DemoToggle kind="Follow" id={p.id} />
          </div>
        ))}
      </section>
      <section>
        <h2>Popular collections</h2>
        {collections.slice(1, 3).map((c) => (
          <Link
            className="rail-collection"
            href={`/collections/${c.id}`}
            key={c.id}
          >
            {c.title}
            <small>{c.items.length} items · Reader collection</small>
          </Link>
        ))}
      </section>
      <section className="rail-give">
        <span className="eyebrow">JUMU’AH GIVING</span>
        <h3>Make room for learning.</h3>
        <p>Islamic Relief UK · Official giving directory</p>
        <Link href="/give?category=education" className="text-link">
          Learn more ↗
        </Link>
      </section>
    </aside>
  );
}
