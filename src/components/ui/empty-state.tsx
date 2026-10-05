import type { ReactNode } from "react";
import { BrandAsset } from "@/components/brand";
export function EmptyState({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <section className="empty-panel large">
      <div className="state-brand">
        <BrandAsset compact />
      </div>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  );
}
