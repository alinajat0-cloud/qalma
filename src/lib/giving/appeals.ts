import { fundraiserSchema } from "./model";
const common = {
  organizerType: "organisation",
  coverImage: null,
  imageLicence: null,
  amountRaised: null,
  target: null,
  currency: "GBP",
  dataMode: "unknown",
  lastVerified: "2026-10-11",
  verification: "official_source_checked",
  endDate: null,
  beneficiaryBio: null,
  state: "pending_review",
  reviewNote:
    "Official appeal page and provider checked for the design preview. Human editorial approval is still required before production publication.",
  revision: 1,
} as const;
export const previewAppeals = [
  fundraiserSchema.parse({
    ...common,
    id: "sudan-islamic-relief",
    title: "Sudan emergency appeal",
    organizer: "Islamic Relief UK",
    provider: "Islamic Relief UK",
    summary:
      "An official appeal for emergency assistance in Sudan. Read the provider’s current explanation of its work and allocation rules before donating.",
    sourceUrl: "https://www.islamic-relief.org.uk/giving/appeals/sudan-appeal/",
    location: "Sudan",
    category: "Emergency relief",
    contextSlug: "sudan",
  }),
  fundraiserSchema.parse({
    ...common,
    id: "palestine-unicef",
    title: "UNICEF appeal for children in Gaza",
    organizer: "UNICEF UK",
    provider: "UNICEF UK",
    summary:
      "An official appeal supporting children in Gaza and the wider State of Palestine. The provider explains how one-off and ongoing donations may be allocated, including wider work.",
    sourceUrl:
      "https://www.unicef.org.uk/donate/children-in-gaza-crisis-appeal/",
    location: "Gaza / State of Palestine",
    category: "Emergency relief",
    contextSlug: "palestine",
  }),
];
/** Import is deliberately limited to already checked metadata; arbitrary URLs are not fetched. */
export function importKnownAppeal(url: string) {
  const f = previewAppeals.find((f) => f.sourceUrl === url);
  return f
    ? {
        ...f,
        state: "draft" as const,
        verification: "unverified" as const,
        lastVerified: null,
        reviewNote: "",
        revision: 1,
      }
    : null;
}
