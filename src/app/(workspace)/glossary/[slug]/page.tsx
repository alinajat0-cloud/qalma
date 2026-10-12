import Link from "next/link";
import { notFound } from "next/navigation";
import { glossary } from "@/lib/learning/glossary";
import { TermDetails } from "@/components/glossary";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = glossary.find((t) => t.id === slug);
  if (!term) notFound();
  return (
    <div className="reading-column">
      <Link href="/glossary" className="text-link">
        ← Glossary
      </Link>
      <TermDetails term={term} />
    </div>
  );
}
