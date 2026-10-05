import Image from "next/image";
import Link from "next/link";

// Locked supplied artwork. Do not replace with text, icons, filters or tracing.
export function BrandAsset({ compact = false }: { compact?: boolean }) {
  return (
    <Image
      src={compact ? "/brand/qalma-icon.png" : "/brand/qalma-wordmark.png"}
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
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className={compact ? "brand brand-compact" : "brand"}
      aria-label="Qalma home"
    >
      <BrandAsset compact={compact} />
    </Link>
  );
}
