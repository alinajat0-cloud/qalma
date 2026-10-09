import Image from "next/image";
import { imageForTopic } from "@/lib/content/images";
/** Only verified, relevant archive images. Unillustrated topics keep their whitespace. */
export function TopicArt({ slug }: { slug: string }) {
  const artwork = imageForTopic(slug);
  if (!artwork) return null;
  return (
    <div className="topic-art archive-art">
      <Image
        src={artwork.image}
        alt={artwork.alt}
        width={700}
        height={460}
        sizes="(max-width: 620px) 90vw, 320px"
      />
      <span>{artwork.title} · The Met · Public domain</span>
    </div>
  );
}
