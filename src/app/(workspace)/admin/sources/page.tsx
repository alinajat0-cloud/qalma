import { SourceReview } from "@/components/source-review";
export const metadata = {
  title: "Source review",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">EDITORIAL</span>
        <h1>Source review</h1>
      </header>
      <SourceReview />
    </>
  );
}
