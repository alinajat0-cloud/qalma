import Link from "next/link";
import { CollectionAdditions } from "@/components/collection-additions";
import { notFound } from "next/navigation";
import { collections } from "@/lib/demo";
import { Byline } from "@/components/community-ui";
import { DemoToggle, DemoNote } from "@/components/demo-actions";
export default async function Collection({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const c = collections.find((c) => c.id === id);
  if (!c) notFound();
  return (
    <div className="reading-column">
      <Link className="text-link" href="/collections">
        ← Public collections
      </Link>
      <div className="page-heading">
        <span className="eyebrow">
          PUBLIC COLLECTION · {c.items.length} ITEMS
        </span>
        <h1>{c.title}</h1>
        <p>{c.description}</p>
      </div>
      <Byline id={c.author} />
      <div className="post-footer">
        <DemoToggle id={`collection-${c.id}`} />
        <DemoToggle kind="Follow" id={c.author} />
      </div>
      <DemoNote />
      {c.items.map((item) => (
        <Link
          className="collection-item"
          key={item.href}
          href={item.href}
          {...(item.href.startsWith("https")
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          <span className="eyebrow">{item.kind}</span>
          <h2>{item.label}</h2>
          <span>Read →</span>
        </Link>
      ))}
      <CollectionAdditions id={c.id} />
    </div>
  );
}
