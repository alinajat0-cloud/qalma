import { Brand } from "@/components/brand";
import Link from "next/link";
export const metadata = { title: "Membership" };
export default function Pricing() {
  return (
    <main id="main" className="article-page">
      <Brand />
      <h1>
        Space for everyone.
        <br />
        <em>Depth for the curious.</em>
      </h1>
      <p>
        During beta, all available features are open to every member. No card
        required. No payments enabled.
      </p>
      <div className="pricing-grid">
        <section className="pricing-card">
          <span className="eyebrow">FREE</span>
          <h2>A place to begin</h2>
          <strong>£0</strong>
          <p>Explore ideas and build a thoughtful learning practice.</p>
          <ul>
            <li>Topics and source discovery</li>
            <li>Community reading and discussion</li>
            <li>Core learning and library tools</li>
          </ul>
        </section>
        <section className="pricing-card">
          <span className="eyebrow">QALMA+</span>
          <h2>Room to go deeper</h2>
          <strong>
            £5.99 <small>/ month</small>
          </strong>
          <p>Proposed future price. Included during beta as features launch.</p>
          <ul>
            <li>Higher research limits</li>
            <li>Advanced source comparison</li>
            <li>Expanded learning history</li>
            <li>Research collections</li>
          </ul>
        </section>
      </div>
      <div className="notice">
        These describe the planned membership model. This foundation preview
        does not yet include the full feature set.
      </div>
      <Link href="/home" className="button primary">
        Explore the preview
      </Link>
    </main>
  );
}
