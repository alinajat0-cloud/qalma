import Image from "next/image";
import Link from "next/link";

// Original artwork embedded in transparent SVG masks; no traced or generated glyphs.
export function BrandAsset({
  compact = false,
  tone = "light",
}: {
  compact?: boolean;
  tone?: "light" | "dark";
}) {
  return (
    <Image
      src={`/brand/qalma-${compact ? "icon" : "wordmark"}-${tone}.svg`}
      alt="Qalma"
      width={compact ? 124 : 372}
      height={124}
      unoptimized
      className={
        compact ? "brand-art brand-art-icon" : "brand-art brand-art-wordmark"
      }
    />
  );
}
export function Brand({
  compact = false,
  tone = "light",
}: {
  compact?: boolean;
  tone?: "light" | "dark";
}) {
  return (
    <Link
      href="/"
      className={compact ? "brand brand-compact" : "brand"}
      aria-label="Qalma home"
    >
      <BrandAsset compact={compact} tone={tone} />
    </Link>
  );
}
