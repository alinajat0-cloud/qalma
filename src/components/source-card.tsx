import { ExternalLink, BookOpen } from "lucide-react";
import { sourceTypes, type SourceRecord, type SourceType } from "@/lib/catalog";
export function SourceBadge({ type }: { type: SourceType }) {
  const info = sourceTypes[type];
  return (
    <span className={`source-badge ${info.color}`}>
      {info.group} · {info.label}
    </span>
  );
}
export function SourceCard({ source }: { source: SourceRecord }) {
  const safeUrl =
    source.url && /^https:\/\//.test(source.url) ? source.url : null;
  return (
    <article className="source-card">
      <SourceBadge type={source.type} />
      <h3>
        <BookOpen size={18} />
        {source.title}
      </h3>
      <p className="muted">{source.reference}</p>
      {source.verified && source.arabic && (
        <p className="arabic" dir="rtl" lang="ar">
          {source.arabic}
        </p>
      )}
      {source.verified && source.text ? (
        <blockquote>{source.text}</blockquote>
      ) : (
        <p className="source-placeholder">
          Source text will appear after it has been loaded and verified from the
          configured provider.
        </p>
      )}
      {source.translationAttribution && (
        <small>{source.translationAttribution}</small>
      )}
      {safeUrl && (
        <a
          href={safeUrl}
          target="_blank"
          rel="noreferrer"
          className="text-link"
        >
          View reference <ExternalLink size={14} />
        </a>
      )}
    </article>
  );
}
