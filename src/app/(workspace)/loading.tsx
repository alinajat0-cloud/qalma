import { BrandAsset } from "@/components/brand";
export default function Loading() {
  return (
    <div role="status" className="empty-panel large">
      <div className="state-brand">
        <BrandAsset compact />
      </div>
      <h2>Opening the reading room…</h2>
    </div>
  );
}
