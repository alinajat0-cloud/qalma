import Link from "next/link";
import { subjects } from "@/lib/learning/subjects";
export function SubjectCards({ compact = false }: { compact?: boolean }) {
  return (
    <div className="subject-grid">
      {(compact ? subjects.slice(0, 6) : subjects).map((s) => (
        <Link
          className="subject-card"
          key={s.slug}
          href={`/subjects/${s.slug}`}
        >
          <h3>{s.title}</h3>
          <p>{s.description}</p>
          <span aria-hidden="true">→</span>
        </Link>
      ))}
    </div>
  );
}
