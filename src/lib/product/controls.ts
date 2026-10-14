import { createHash } from "node:crypto";
// No raw question or network address is retained in the limiter.
export class RequestGate {
  private buckets = new Map<string, { reset: number; count: number }>();
  constructor(
    private limit = 20,
    private windowMs = 60000,
  ) {}
  allow(identity: string, now = Date.now()) {
    const key = createHash("sha256").update(identity).digest("hex");
    for (const [id, bucket] of this.buckets)
      if (bucket.reset <= now) this.buckets.delete(id);
    let bucket = this.buckets.get(key);
    if (!bucket) {
      if (this.buckets.size >= 2000) return false;
      bucket = { reset: now + this.windowMs, count: 0 };
      this.buckets.set(key, bucket);
    }
    return ++bucket.count <= this.limit;
  }
}
const gate = new RequestGate();
export function allowRequest(request: Request) {
  // Best-effort instance protection only. Paid calls also require atomic DB quotas.
  return gate.allow(
    request.headers.get("x-vercel-forwarded-for") ?? "anonymous-instance",
  );
}
export function questionKey(question: string, filters: unknown = {}) {
  return createHash("sha256")
    .update(
      JSON.stringify([
        question.trim().toLowerCase().replace(/\s+/g, " "),
        filters,
      ]),
    )
    .digest("hex");
}
export function modelTier(question: string) {
  return question.length > 180 ||
    /\b(compare|disagree|difference|schools|madhhabs|evil|finance|AI|versus)\b/i.test(
      question,
    )
    ? "complex"
    : "simple";
}
