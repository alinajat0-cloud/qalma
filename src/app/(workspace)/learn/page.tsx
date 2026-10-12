import { LearnDemo } from "@/components/learn-demo";
import { LearningDashboard } from "@/components/learning-dashboard";
export const metadata = { title: "Learn & recall" };
export default function Learn() {
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">LEARN</span>
        <h1>Remember what you study.</h1>
        <p>
          Turn readings and highlights into recall questions, then review them
          over time.
        </p>
      </header>
      <LearningDashboard />
      <section className="home-section">
        <h2>Learning paths</h2>
        <LearnDemo />
      </section>
    </>
  );
}
