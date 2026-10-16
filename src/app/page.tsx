import Link from "next/link";
import { Brand } from "@/components/brand";
import { journeys } from "@/lib/daily/curriculum";
export const metadata = {
  title: "Qalma · A little learning. A lasting connection.",
  description:
    "Personalised daily Islamic learning, meaningful Journeys and active recall. Qalma for iOS and Android is coming soon.",
};
function Phone({ kind = "today" }: { kind?: "today" | "lesson" | "recall" }) {
  return (
    <div
      className={`marketing-phone ${kind}`}
      aria-label={`${kind} app design preview`}
    >
      <div className="phone-island" />
      <div className="phone-status">
        9:41 <span>● ▰</span>
      </div>
      <p className="phone-eyebrow">
        {kind === "today"
          ? "YOUR DAILY MOMENT"
          : kind === "lesson"
            ? "THE INNER LIFE · 1 OF 5"
            : "A MOMENT TO REMEMBER"}
      </p>
      {kind === "today" ? (
        <>
          <h3>
            A little wiser.
            <br />
            Every day.
          </h3>
          <p>Make a little room for something meaningful.</p>
          <div className="phone-feature">
            <span>YOUR NEXT LESSON · 5 MIN</span>
            <h4>
              It begins
              <br />
              with intention.
            </h4>
            <p>Discover the meaning of niyyah.</p>
            <b>Start my lesson →</b>
          </div>
          <p className="phone-review">◎ &nbsp; A gentle review awaits</p>
          <div className="phone-tabs">
            Today &nbsp; Learn &nbsp; Library &nbsp; Give
          </div>
        </>
      ) : kind === "lesson" ? (
        <>
          <div className="phone-progress" />
          <h3>
            Small actions.
            <br />
            Meaningful
            <br />
            intentions.
          </h3>
          <div className="phone-arabic" lang="ar" dir="rtl">
            نية
          </div>
          <h4>Niyyah · Intention</h4>
          <p>
            The purpose behind an action. A familiar act can become a moment of
            mindful intention.
          </p>
          <b className="phone-next">Continue →</b>
        </>
      ) : (
        <>
          <h3>
            What stayed
            <br />
            with you?
          </h3>
          <p>How would you explain intention in your own words?</p>
          <div className="phone-answer">
            It is the purpose behind what I choose to do…
          </div>
          <p>
            No perfect wording needed.
            <br />
            Start with what you remember.
          </p>
          <b className="phone-next">Review my answer →</b>
          <span className="phone-caption">
            A little practice helps knowledge stick.
          </span>
        </>
      )}
    </div>
  );
}
export default function Page() {
  return (
    <main id="main" className="marketing">
      <header className="marketing-nav">
        <Brand />
        <nav aria-label="Website">
          <a href="#how">How it works</a>
          <a href="#journeys">Journeys</a>
          <a className="marketing-cta" href="#download">
            Download Qalma ↗
          </a>
        </nav>
      </header>
      <section className="marketing-hero">
        <div>
          <p className="marketing-eyebrow">
            A LITTLE LEARNING. A LASTING CONNECTION.
          </p>
          <h1>
            Learn Islam
            <br />
            every day.
            <br />
            <em>Remember</em>
            <br />
            what you learn.
          </h1>
          <p className="marketing-lead">
            Personalised 5–10 minute lessons in Islamic knowledge, history and
            ideas, with active recall designed to help knowledge stick.
          </p>
          <div className="marketing-actions">
            <a className="marketing-cta" href="#download">
              Download Qalma ↗
            </a>
            <a href="#how">See how it works ↓</a>
          </div>
          <small>In development for iOS & Android</small>
        </div>
        <div className="phone-stage">
          <span className="orbit-word">Curiosity becomes a habit.</span>
          <Phone />
          <span className="mockup-label">PRODUCT DESIGN PREVIEW</span>
        </div>
      </section>
      <section className="marketing-how" id="how">
        <p className="marketing-eyebrow">YOUR OWN PATH, ONE DAY AT A TIME</p>
        <h2>
          A few minutes.
          <br />
          Something that stays.
        </h2>
        <ol>
          {[
            "Tell us what you want to learn",
            "Follow your personal Journey",
            "Learn in a few minutes",
            "Test yourself",
            "Review at the right time",
          ].map((x, i) => (
            <li key={x}>
              <span>0{i + 1}</span>
              {x}
            </li>
          ))}
        </ol>
      </section>
      <section className="marketing-split">
        <div>
          <p className="marketing-eyebrow">PERSONALISED, NEVER PRESUMED</p>
          <h2>
            Start where
            <br />
            you are.
          </h2>
          <p>
            New beginnings. Familiar questions. A fresh curiosity. Your
            interests and your pace help shape your first Journey. You can
            always change direction.
          </p>
        </div>
        <div className="onboarding-preview">
          <span>LET’S GET TO KNOW YOU</span>
          <h3>
            What sparks
            <br />
            your curiosity?
          </h3>
          {["Foundations", "Islamic history", "Spirituality", "Hadith"].map(
            (x, i) => (
              <div className={i === 2 ? "selected" : ""} key={x}>
                {x}
                <span>{i === 2 ? "✓" : "+"}</span>
              </div>
            ),
          )}
          <small>Onboarding design preview</small>
        </div>
      </section>
      <section className="marketing-split marketing-ivory">
        <div className="phone-stage">
          <Phone kind="lesson" />
        </div>
        <div>
          <p className="marketing-eyebrow">ONE IDEA AT A TIME</p>
          <h2>
            Less scrolling.
            <br />
            More discovery.
          </h2>
          <p>
            Short lessons make space for a single meaningful idea. Read, pause,
            connect it to your life — then put it into your own words.
          </p>
          <span className="marketing-note">
            Daily lessons · Clear explanations · Source context
          </span>
        </div>
      </section>
      <section id="journeys" className="marketing-journeys">
        <p className="marketing-eyebrow">FOLLOW YOUR CURIOSITY</p>
        <h2>
          There’s a Journey
          <br />
          for your next question.
        </h2>
        <div className="journey-path">
          {journeys.map((j, i) => (
            <div key={j.id}>
              <span>{i + 1}</span>
              <p>{j.subject}</p>
              <h3>{j.title}</h3>
              <small>5 introductory lessons</small>
            </div>
          ))}
        </div>
        <p>
          Begin gently. Find your rhythm. Explore another path whenever you
          like.
        </p>
      </section>
      <section className="marketing-split">
        <div>
          <p className="marketing-eyebrow">REMEMBER WHAT YOU LEARN</p>
          <h2>
            A little recall.
            <br />A lasting connection.
          </h2>
          <p>
            Bring an idea back to mind, compare your answer and return to it
            later. Progress is about what you practise, never a score for your
            faith.
          </p>
        </div>
        <div className="phone-stage">
          <Phone kind="recall" />
        </div>
      </section>
      <section className="marketing-give">
        <p className="marketing-eyebrow">SMALL ACTS, REAL CARE</p>
        <h2>
          Let learning
          <br />
          lead to kindness.
        </h2>
        <p>
          Discover humanitarian appeals and give directly with the organisations
          behind them. Simple, thoughtful, and always on their official
          websites.
        </p>
        <Link href="/give">Explore the Give preview ↗</Link>
      </section>
      <section className="marketing-trust">
        <p className="marketing-eyebrow">CURIOSITY, WITH CARE</p>
        <h2>Knowledge deserves context.</h2>
        <p>
          Qalma’s learning foundation connects ideas to sources and makes room
          for different scholarly perspectives. Demo lessons are awaiting
          specialist review; they are educational introductions, not personal
          religious rulings.
        </p>
      </section>
      <section className="marketing-download" id="download">
        <p className="marketing-eyebrow">A NEW DAILY RITUAL</p>
        <h2>
          Make room for
          <br />
          meaningful learning.
        </h2>
        <p>Qalma for iOS and Android is in development.</p>
        <div className="store-badges">
          <span>iOS · Coming soon</span>
          <span>Android · Coming soon</span>
        </div>
        <p>Store downloads are not available yet.</p>
        <Link href="/onboarding">Try the interactive product preview →</Link>
      </section>
      <footer className="marketing-footer">
        <Brand />
        <p>A little learning. A lasting connection.</p>
        <Link href="/about">About</Link>
        <Link href="/onboarding">Product preview</Link>
        <span>© {new Date().getFullYear()} Qalma</span>
      </footer>
    </main>
  );
}
