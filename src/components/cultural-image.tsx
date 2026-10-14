import Image from "next/image";
import { imageForTopic } from "@/lib/content/images";
export function CulturalImage({
  topic,
  compact = false,
}: {
  topic: string;
  compact?: boolean;
}) {
  const artwork = imageForTopic(topic);
  if (!artwork) return null;
  return (
    <figure className={`cultural-image ${compact ? "compact" : ""}`}>
      <a
        href={artwork.image}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Expand ${artwork.title}`}
      >
        <Image
          src={artwork.image}
          alt={artwork.alt}
          width={700}
          height={460}
          sizes="(max-width: 620px) 90vw, 600px"
        />
      </a>
      <figcaption>
        <a href={artwork.sourceUrl} target="_blank" rel="noopener noreferrer">
          {artwork.title} ↗
        </a>
        <span>
          {artwork.date} · {artwork.institution} · Public domain
        </span>
        {!compact && (
          <details>
            <summary>About this object</summary>
            <p>{artwork.caption}</p>
            <p>
              {artwork.creator} ·{" "}
              <a href={artwork.licenceUrl}>Image rights: {artwork.licence}</a>
            </p>
          </details>
        )}
      </figcaption>
    </figure>
  );
}
