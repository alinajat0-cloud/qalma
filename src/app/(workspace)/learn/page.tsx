import { LearningDashboard } from "@/components/learning-dashboard";
import { LearnDemo } from "@/components/learn-demo";
export const metadata = { title: "Learn" };
export default function Learn() {
  return (
    <>
      <header className="page-heading learn-heading">
        <span className="eyebrow">LEARN</span>
        <h1>A little learning, remembered.</h1>
        <p>Your next step is right here.</p>
      </header>
      <LearningDashboard />
      <details className="reading-disclosure">
        <summary>Browse learning paths</summary>
        <LearnDemo />
      </details>
    </>
  );
}
