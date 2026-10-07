import Link from "next/link";
import { collections, person, type Post } from "@/lib/demo";
import { DemoToggle } from "./demo-actions";
export function Avatar({ id, large = false }: { id: string; large?: boolean }) {
  const p = person(id);
  return (
    <span
      className={`person-avatar ${p.color} ${large ? "large-avatar" : ""}`}
      aria-hidden="true"
    >
      {p.initials}
    </span>
  );
}
export function Byline({ id, detail }: { id: string; detail?: string }) {
  const p = person(id);
  return (
    <div className="byline">
      <Link href={`/profile/${id}`} aria-label={`${p.name} profile`}>
        <Avatar id={id} />
      </Link>
      <div>
        <Link href={`/profile/${id}`} className="author-name">
          {p.name}
        </Link>
        <small>{detail ?? `@${p.handle}`}</small>
      </div>
    </div>
  );
}
export function StoryArt({ variant = "courtyard" }: { variant?: string }) {
  return (
    <div
      className={`story-art art-${variant}`}
      role="img"
      aria-label="Editorial illustration of people reading together beneath a courtyard arch"
    >
      <svg viewBox="0 0 640 340" fill="none" aria-hidden="true">
        <rect width="640" height="340" fill="#c9a96b" />
        <path d="M0 0H640V340H0Z" fill="#0f4d3c" opacity=".2" />
        <path
          d="M40 340V140Q40 10 170 10Q300 10 300 140V340M340 340V140Q340 10 470 10Q600 10 600 140V340"
          fill="#1f1f1d"
        />
        <path
          d="M80 340V160Q80 60 170 60Q260 60 260 160V340M380 340V160Q380 60 470 60Q560 60 560 160V340"
          fill="#0f4d3c"
        />
        <circle cx="475" cy="115" r="25" fill="#f7f3e9" opacity=".65" />
        <path d="M0 300L640 270V340H0" fill="#c9a96b" />
        <ellipse
          cx="330"
          cy="282"
          rx="110"
          ry="15"
          fill="#1f1f1d"
          opacity=".25"
        />
        <path d="M240 225H425V242H240Z" fill="#f7f3e9" />
        <path d="M260 240V300M405 240V293" stroke="#1f1f1d" strokeWidth="10" />
        <circle cx="212" cy="163" r="19" fill="#c9a96b" />
        <path
          d="M185 224Q180 185 210 182Q242 183 238 230L230 285H190Z"
          fill="#f7f3e9"
        />
        <path d="M233 213L277 224" stroke="#f7f3e9" strokeWidth="15" />
        <circle cx="445" cy="172" r="18" fill="#c9a96b" />
        <path
          d="M420 230Q410 189 445 190Q478 192 470 231L477 282H422Z"
          fill="#1f1f1d"
        />
        <path d="M430 216L394 224" stroke="#1f1f1d" strokeWidth="14" />
        <path d="M298 220L330 211L352 220L329 225Z" fill="#0f4d3c" />
      </svg>
    </div>
  );
}
export function PostCard({
  post,
  featured = false,
}: {
  post: Post;
  featured?: boolean;
}) {
  return (
    <article
      className={`post post-${post.type} ${featured ? "featured-post" : ""}`}
    >
      {post.type === "story" && (
        <Link href={`/community/${post.id}`} tabIndex={-1} aria-hidden="true">
          <StoryArt variant={post.id} />
        </Link>
      )}
      <div className="post-content">
        <div className="post-author">
          <Byline id={post.author} detail={`${post.category} · ${post.time}`} />
          <DemoToggle id={post.author} kind="Follow" />
        </div>
        <span className="post-type">
          {post.type}
          {post.type === "story" && post.place ? ` · ${post.place}` : ""}
        </span>
        <h2>
          <Link href={`/community/${post.id}`}>{post.title}</Link>
        </h2>
        <p>{post.excerpt}</p>
        <div className="source-status">
          Community {post.type === "discussion" ? "question" : "reflection"} ·{" "}
          {post.id === "understanding-kasb"
            ? "1 linked reading"
            : "0 cited sources"}
        </div>
        <div className="post-footer">
          <span>
            {post.type === "discussion"
              ? `${post.replies} replies · demo`
              : `${post.minutes} min read`}
          </span>
          <DemoToggle id={post.id} kind="Useful" />
          <Link href={`/community/${post.id}#replies`} className="text-link">
            Reply
          </Link>
          <DemoToggle id={post.id} />
          <Link href={`/community/${post.id}`} className="text-link">
            {post.type === "discussion"
              ? "Read discussion"
              : "Read " + post.type}{" "}
            →
          </Link>
        </div>
      </div>
    </article>
  );
}
export function CollectionCard({
  collection,
}: {
  collection: (typeof collections)[number];
}) {
  return (
    <article className="collection-card">
      <span className="eyebrow">
        PUBLIC COLLECTION · {collection.items.length} ITEMS
      </span>
      <h3>
        <Link href={`/collections/${collection.id}`}>{collection.title}</Link>
      </h3>
      <p>{collection.description}</p>
      <Byline id={collection.author} />
      <small className="social-count">
        {collection.id === "andalus" ? 24 : 18} saves · illustrative, not a
        source rating
      </small>
      <div className="post-footer">
        <Link className="text-link" href={`/collections/${collection.id}`}>
          Open collection →
        </Link>
        <DemoToggle id={`collection-${collection.id}`} />
        <DemoToggle id={collection.author} kind="Follow" />
      </div>
    </article>
  );
}
export function SectionTitle({
  title,
  href,
  label = "View all",
}: {
  title: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="section-heading editorial-heading">
      <h2>{title}</h2>
      {href && (
        <Link href={href} className="text-link">
          {label} →
        </Link>
      )}
    </div>
  );
}
