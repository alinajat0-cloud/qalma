import { GiveDirectory } from "@/components/give-directory";
export const metadata = { title: "Give" };
export default async function Give({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">GIVE · OUTBOUND DIRECTORY</span>
        <h1>Let understanding lead to care.</h1>
        <p>
          Discover causes, understand their context, and support organisations
          directly.
        </p>
      </div>
      <section className="giving-strip">
        <span className="eyebrow">JUMU’AH GIVING</span>
        <h2>Make space for generosity.</h2>
        <p>
          Explore a cause that matters to you. There is no pressure, target, or
          donation processing here.
        </p>
        <p className="donation-notice">
          Donations are completed directly with the listed organisation. Qalma
          does not receive donation money.
        </p>
      </section>
      <GiveDirectory initial={category} />
    </>
  );
}
