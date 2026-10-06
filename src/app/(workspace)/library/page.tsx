import { LibraryDemo } from "@/components/library-demo";
export const metadata = { title: "Your library" };
export default function Library() {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">YOUR LIBRARY</span>
        <h1>Worth returning to.</h1>
        <p>Your collections and the things you want to read again.</p>
      </div>
      <LibraryDemo />
    </>
  );
}
