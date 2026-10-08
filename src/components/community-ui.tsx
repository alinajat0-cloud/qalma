import Link from "next/link";
export { CollectionCard } from "./editorial-ui";
export function SectionTitle({
  title,
  href,
  label = "View all",
}: {
  title: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="section-heading editorial-heading">
      <h2>{title}</h2>
      {href && (
        <Link href={href} className="text-link">
          {label} →
        </Link>
      )}
    </div>
  );
}
