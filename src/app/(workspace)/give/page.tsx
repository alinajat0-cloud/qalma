import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fundraiserSchema } from "@/lib/giving/model";
import { previewAppeals } from "@/lib/giving/appeals";
export const metadata = { title: "Give · official aid appeals" };
export default async function Give() {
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
    <section className="daily">
      <p className="daily-kicker">SMALL ACTS, REAL CARE</p>
      <h1>
        Make room
        <br />
        for kindness.
      </h1>
      <p className="daily-intro">
        Support an official humanitarian appeal. Give directly through the
        organisation you choose.
      </p>
      {unavailable && (
        <p role="status">
          Appeals are temporarily unavailable. Please return later.
        </p>
      )}
      {records.map((record) => (
        <article className="daily-hero" key={record.id}>
          <p className="daily-kicker">
            {record.location} · {record.provider}
          </p>
          <h2>{record.title}</h2>
          <p>{record.summary}</p>
          <p className="daily-footnote">
            {!client ? "Preview listing · editorial approval pending. " : ""}
            Impact, current fundraising totals and allocation details are
            provided by the organisation.
          </p>
          <a
            className="button"
            href={record.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Give with {record.provider} ↗
          </a>
        </article>
      ))}
      <p className="daily-footnote">
        Qalma never collects payment details. No estimated impact or fundraising
        totals are invented.
      </p>
      <Link className="text-link" href="/admin/give">
        Editorial review
      </Link>
    </section>
  );
}
