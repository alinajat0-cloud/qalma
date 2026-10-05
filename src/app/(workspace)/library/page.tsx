import { PageHeading } from "@/components/ui/page-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
export const metadata = { title: "Library" };
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="YOUR LIBRARY"
        title="Keep what stays with you."
        description="A home for sources, ideas, and notes you want to return to."
      />
      <EmptyState
        eyebrow="IN THE CHAPTERS AHEAD"
        title="Every library begins with one idea."
        description="Saving sources, organising collections, and adding notes are not available in this foundation release. Explore the topic catalog while these tools take shape."
      >
        <ButtonLink href="/explore" variant="secondary">
          Explore topic previews
        </ButtonLink>
      </EmptyState>
    </>
  );
}
