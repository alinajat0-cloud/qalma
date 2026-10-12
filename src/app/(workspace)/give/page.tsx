import Link from "next/link";
import { GiveDirectory } from "@/components/give-directory";
import { createClient } from "@/lib/supabase/server";
import { fundraiserSchema } from "@/lib/giving/model";
import { previewAppeals } from "@/lib/giving/appeals";
export const metadata = { title: "Give · official aid appeals" };
export default async function Give({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const client = await createClient();
  let records = previewAppeals;
  let unavailable = false;
  if (client) {
    const { data, error } = await client
      .from("giving_records")
      .select("data")
      .eq("state", "published");
    unavailable = !!error;
    records = (data ?? []).flatMap((row) => {
      const parsed = fundraiserSchema.safeParse(row.data);
      return parsed.success && parsed.data.state === "published"
        ? [parsed.data]
        : [];
    });
  }
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">UNDERSTAND → CARE → ACT</span>
        <h1>Find an informed way to help.</h1>
        <p>
          Read humanitarian context, inspect an official appeal and donate
          directly with its provider.
        </p>
      </header>
      <p className="donation-notice">
        Qalma does not collect card details or receive your donation. Every
        donation button opens the original provider’s website.
      </p>
      {unavailable && (
        <p role="status">
          The reviewed appeal directory is temporarily unavailable. Please
          return later.
        </p>
      )}
      <GiveDirectory
        records={records}
        preview={!client}
        initial={category}
        today={new Date().toISOString().slice(0, 10)}
      />
      <details className="reading-disclosure">
        <summary>For editors</summary>
        <Link className="text-link" href="/admin/give">
          Prepare and review fundraiser records →
        </Link>
      </details>
    </>
  );
}
