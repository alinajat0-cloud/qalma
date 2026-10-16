import { LibraryDemo } from "@/components/library-demo";
export const metadata = { title: "Your library" };
export default function Library() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">YOUR LIBRARY</span>
        <h1>Your personal knowledge library.</h1>
        <p>
          Find your saved readings, notes, highlights, glossary terms and recall
          reviews.
        </p>
      </div>
      <LibraryDemo />
    </>
  );
}
