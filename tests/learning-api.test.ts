import { describe, expect, it } from "vitest";
import {
  buildProfile,
  emptyState,
  finishLesson,
  today,
  review,
  milestones,
} from "../packages/learning";
import { GET, POST } from "../src/app/api/v1/learning/route";
describe("shared learning boundary", () => {
  it("uses the same recommendation and progress on either client", () => {
    const p = buildProfile({ interests: ["Hadith"] });
    const first = today(p, emptyState).nextLesson!;
    const s = finishLesson(emptyState, first.id);
    expect(today(p, s).nextLesson?.id).not.toBe(first.id);
    expect(milestones(s).firstLesson).toBe(true);
    expect(() => review(s, "unknown", "comfortable")).toThrow();
  });
  it("exposes a versioned catalog and accepts a bounded native stateless request", async () => {
    const catalog = await GET().json();
    expect(catalog.version).toBe(1);
    expect(catalog.lessons).toHaveLength(20);
    const response = await POST(
      new Request("https://qalma.test/api/v1/learning", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          lessonId: catalog.lessons[0].id,
          state: emptyState,
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect((await response.json()).persistence).toBe("device-only");
  });
  it("rejects cross-origin browser requests and unknown lessons", async () => {
    const request = (origin?: string) =>
      new Request("https://qalma.test/api/v1/learning", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(origin ? { origin } : {}),
        },
        body: JSON.stringify({
          action: "complete",
          lessonId: "unknown",
          state: emptyState,
        }),
      });
    expect((await POST(request("https://untrusted.test"))).status).toBe(400);
    expect((await POST(request())).status).toBe(400);
  });
});
