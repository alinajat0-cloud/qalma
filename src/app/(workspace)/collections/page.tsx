import { collections } from "@/lib/demo";
import { CollectionCard } from "@/components/community-ui";
import { DemoNote } from "@/components/demo-actions";
export const metadata = { title: "Public collections" };
export default function Collections() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">COLLECTED BY READERS</span>
        <h1>Follow a thread of thought.</h1>
        <p>
          Topics, essays, sources and stories, brought together with a point of
          view.
        </p>
      </div>
      <DemoNote />
      <div className="collection-grid">
        {collections.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </div>
    </>
  );
}
