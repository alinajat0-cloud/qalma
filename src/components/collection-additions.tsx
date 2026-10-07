"use client";
import Link from "next/link";
import { searchIndex } from "@/lib/discovery";
import { useDemoValue } from "./demo-actions";
const items = [
  ...searchIndex,
  {
    id: "free-will-answer",
    title: "Free will: a comparison",
    href: "/ask?demo=free-will",
    kind: "Demo answer",
  },
];
function Added({
  collection,
  item,
}: {
  collection: string;
  item: (typeof items)[number];
}) {
  const added = useDemoValue(`collection-item:${collection}:${item.id}`);
  return added === "yes" ? (
    <Link className="collection-item" href={item.href}>
      <span className="eyebrow">ADDED IN THIS BROWSER · {item.kind}</span>
      <h2>{item.title}</h2>
    </Link>
  ) : null;
}
export function CollectionAdditions({ id }: { id: string }) {
  return (
    <>
      {items.map((item) => (
        <Added collection={id} item={item} key={item.id} />
      ))}
    </>
  );
}
