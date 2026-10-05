import { PageHeading } from "@/components/ui/page-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
export const metadata = { title: "Discuss" };
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="DISCUSS"
        title="Room for a thoughtful conversation."
        description="Questions, essays, and perspectives, with context and care."
      />
      <EmptyState
        eyebrow="IN THE CHAPTERS AHEAD"
        title="A space for considered voices."
        description="Community publishing is not open in this foundation release. No discussions or essays have been published yet."
      >
        <ButtonLink href="/explore" variant="secondary">
          Explore topic previews
        </ButtonLink>
      </EmptyState>
    </>
  );
}
