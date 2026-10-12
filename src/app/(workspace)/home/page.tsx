import { LearningHome } from "@/components/learning-home";
export const metadata = { title: "Home" };
export default function Home() {
  return (
    <LearningHome
      date={new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/London",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date())}
    />
  );
}
