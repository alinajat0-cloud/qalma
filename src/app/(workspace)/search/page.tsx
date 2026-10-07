import { UniversalSearch } from "@/components/universal-search";
export const metadata = { title: "Search" };
export default async function Search({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return <UniversalSearch initial={q} />;
}
