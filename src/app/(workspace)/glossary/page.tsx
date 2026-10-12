import { GlossaryBrowser } from "@/components/glossary";
export const metadata = { title: "Islamic glossary" };
export default function Page() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">ARABIC & ISLAMIC TERMS</span>
        <h1>Understand the words you read.</h1>
        <p>
          Look up roots, meanings and source context. Technical meanings can
          differ by discipline and school.
        </p>
      </div>
      <GlossaryBrowser />
    </>
  );
}
