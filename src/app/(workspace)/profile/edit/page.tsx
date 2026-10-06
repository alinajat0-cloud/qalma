import { DemoEditor } from "@/components/demo-actions";
import Link from "next/link";
export default function Edit() {
  return (
    <div className="reading-column">
      <Link href="/profile" className="text-link">
        ← Public profile
      </Link>
      <h1>Edit profile</h1>
      <p className="demo-note">
        Demo form only. No account or personal details are stored.
      </p>
      <DemoEditor />
    </div>
  );
}
