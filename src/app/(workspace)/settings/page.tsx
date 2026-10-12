import { PrivacyControls } from "@/components/private-tools";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
export const metadata = { title: "Settings" };
export default function Settings() {
  return (
    <>
      <PageHeading
        eyebrow="SETTINGS"
        title="Settings"
        description="Account and membership information."
      />
      <PrivacyControls />
      <div className="settings-panel">
        <ShieldCheck className="gold-text" aria-hidden="true" />
        <h2>Beta access</h2>
        <p>
          All product features will be accessible during beta as they become
          available. No payments are enabled.
        </p>
        <Link href="/pricing" className="text-link">
          View membership information
        </Link>
        <hr />
        <h3>Sources before certainty</h3>
        <p>
          Qalma distinguishes source text, interpretation, historical analysis,
          and community opinion.
        </p>
        <Link href="/about" className="text-link">
          Read our approach
        </Link>
      </div>
    </>
  );
}
