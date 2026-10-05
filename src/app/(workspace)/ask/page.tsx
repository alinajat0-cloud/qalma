import { PageHeading } from "@/components/ui/page-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
export const metadata = { title: "Ask" };
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="ASK QALMA"
        title="Good questions deserve grounded answers."
        description="A research companion that shows its sources and makes room for disagreement."
      />
      <EmptyState
        eyebrow="IN THE CHAPTERS AHEAD"
        title="The research desk is being prepared."
        description="Sourced answers and conversation history are not available in this foundation release. For now, explore the topic catalog to find a question worth following."
      >
        <ButtonLink href="/explore" variant="secondary">
          Explore topic previews
        </ButtonLink>
      </EmptyState>
    </>
  );
}
