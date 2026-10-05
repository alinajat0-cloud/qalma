import { PageHeading } from "@/components/ui/page-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
export const metadata = { title: "Learn" };
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="LEARN"
        title="Read. Recall. Return."
        description="Make understanding a practice, one idea at a time."
      />
      <EmptyState
        eyebrow="IN THE CHAPTERS AHEAD"
        title="Your next chapter starts here."
        description="Lessons, recall exercises, and review reminders are not available in this foundation release. Begin by discovering a topic that interests you."
      >
        <ButtonLink href="/explore" variant="secondary">
          Explore topic previews
        </ButtonLink>
      </EmptyState>
    </>
  );
}
