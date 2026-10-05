import { PageHeading } from "@/components/ui/page-heading";
import { TopicBrowser } from "@/components/topic-browser";
export const metadata = { title: "Explore" };
export default function Explore() {
  return (
    <>
      <PageHeading
        eyebrow="A MAP OF CONNECTED IDEAS"
        title="Follow your curiosity."
        description="Begin with a topic. See where it takes you."
      />
      <TopicBrowser />
    </>
  );
}
