import { CommunityFeed } from "@/components/community-feed";
import { DemoNote } from "@/components/demo-actions";
export const metadata = { title: "Community" };
export default async function Community({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">THE QALMA COMMUNITY</span>
        <h1>Knowledge is better shared.</h1>
        <p>
          People to learn from. Questions to think about. Stories that stay with
          you.
        </p>
      </div>
      <DemoNote />
      <CommunityFeed initial={tab} />
    </>
  );
}
