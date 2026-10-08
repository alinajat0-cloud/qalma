import Link from "next/link";
import { notFound } from "next/navigation";
import { readingPaths, privateCollection } from "@/lib/content/corpus";
import { DemoToggle } from "@/components/demo-actions";
import { CollectionAdditions } from "@/components/collection-additions";
export default async function Collection({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const c = [privateCollection, ...readingPaths].find((c) => c.id === id);
  if (!c) notFound();
  return (
    <div className="reading-column">
      <Link href="/collections" className="text-link">
        ← Reading paths
      </Link>
      <div className="page-heading">
        <span className="eyebrow">
          {id === "understand"
            ? "PRIVATE · THIS BROWSER"
            : "QALMA READING PATH"}
        </span>
        <h1>{c.title}</h1>
        <p>{c.description}</p>
      </div>
      {id !== "understand" && <DemoToggle id={`collection-${c.id}`} />}
      <p className="demo-note">
        Editorial readings, with source and perspective labels. Your saves and
        notes remain private to this browser.
      </p>
      {c.items.map((item, i) => (
        <Link className="collection-item" key={item.href} href={item.href}>
          <span className="eyebrow">
            {String(i + 1).padStart(2, "0")} · {item.kind}
          </span>
          <h2>{item.label}</h2>
          <span>Explore →</span>
        </Link>
      ))}
      {id === "understand" && <CollectionAdditions id={id} />}
    </div>
  );
}
