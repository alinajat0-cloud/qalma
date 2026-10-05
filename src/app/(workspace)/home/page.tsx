import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  BookOpen,
  Feather,
  Layers,
  Search,
  MoveUpRight,
} from "lucide-react";
import { topics } from "@/lib/catalog";
import { requireViewer } from "@/lib/auth/session";
export const metadata = { title: "Your reading room" };
export default async function Home() {
  const viewer = await requireViewer();
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR READING ROOM</span>
          <h1>
            {viewer.user
              ? `Welcome, ${viewer.profile?.display_name || "reader"}.`
              : "Begin with curiosity."}
          </h1>
          <p>There is always another connection to make.</p>
        </div>
        <span className="edition">
          QALMA
          <br />
          <strong>THE FIRST CHAPTER</strong>
        </span>
      </div>
      <section className="home-hero">
        <div>
          <span className="eyebrow">A QUESTION IS A GOOD BEGINNING</span>
          <h2>
            Follow the question.
            <br />
            <em>Find the connections.</em>
          </h2>
          <p>
            Explore Islamic knowledge through its sources,
            <br className="desktop-break" /> its history, and the conversations
            around it.
          </p>
          <Link href="/ask" className="question-entry">
            <Search size={20} />
            <span>What would you like to understand?</span>
            <span className="question-enter">
              <MoveUpRight size={19} />
            </span>
          </Link>
          <div className="question-examples">
            <span>Start with</span>
            <Link href="/explore/free-will-qadr">Free will & qadr</Link>
            <Link href="/explore/charity">The ethics of giving</Link>
          </div>
        </div>
      </section>
      <section className="home-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FOLLOW A THREAD</span>
            <h2>Ideas worth exploring</h2>
          </div>
          <Link href="/explore" className="text-link">
            Browse topics <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="topic-grid">
          {topics.slice(0, 3).map((topic) => (
            <Link
              className="topic-card"
              key={topic.slug}
              href={`/explore/${topic.slug}`}
            >
              <div className="topic-top">
                <span>{topic.category}</span>
                <span>{topic.number}</span>
              </div>
              <h3>{topic.title}</h3>
              <p>{topic.description}</p>
              <div className="topic-bottom">
                <span>Topic preview</span>
                <ArrowUpRight size={18} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="home-lower">
        <div className="learning-intro">
          <div className="section-heading">
            <span className="eyebrow">MAKE KNOWLEDGE YOUR OWN</span>
            <BookOpen size={20} />
          </div>
          <h2>
            A little reading.
            <br />A lasting understanding.
          </h2>
          <p>
            Build a practice of reflection and recall.
            <br />
            Your learning journey begins here.
          </p>
          <Link href="/learn" className="button secondary small">
            Explore learning
          </Link>
          <div className="learning-steps">
            <span>01 Read</span>
            <span>02 Recall</span>
            <span>03 Return</span>
          </div>
        </div>
        <div className="approach-panel">
          <span className="eyebrow">KNOW WHAT YOU’RE READING</span>
          <h2>
            Not all sources
            <br />
            say the same thing.
          </h2>
          <p>
            We keep the text, its interpretation, and the discussion distinct.
          </p>
          <div className="source-key">
            <span>
              <BookOpen size={15} /> Primary sources
            </span>
            <span>
              <Layers size={15} /> Scholarship
            </span>
            <span>
              <Feather size={15} /> Community
            </span>
          </div>
          <Link href="/about" className="text-link">
            Our source-first approach <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <div className="preview-banner">
        <Compass size={19} />
        <p>
          <strong>You’re in the first chapter.</strong> This foundation preview
          introduces the space. Research, learning, and community features are
          being built in the phases ahead.
        </p>
      </div>
    </>
  );
}
