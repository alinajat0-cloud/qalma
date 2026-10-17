import { describe, it, expect, vi } from "vitest";
import {
  lessons,
  journeys,
  lessonBlockSchema,
  finishLesson,
  emptyState,
  journeyStages,
  review,
  stateSchema,
  buildProfile,
  learningReason,
  memoryConcepts,
} from "../packages/learning";
import { representativeLessons } from "../packages/learning/representative-lessons";
import sources from "../packages/learning/sources.json";
import { fetchCampaigns } from "../packages/giving/api";
import { previewAppeals } from "../src/lib/giving/appeals";
describe("mobile curriculum and memory", () => {
  it("retains IDs and supplies valid source-grounded block sequences", () => {
    for (const l of lessons) {
      expect(l.blocks.length).toBeGreaterThanOrEqual(5);
      for (const b of l.blocks) {
        expect(lessonBlockSchema.safeParse(b).success).toBe(true);
        if (b.type === "multipleChoice")
          expect(b.correct).toBeLessThan(b.options.length);
      }
      expect(l.blocks.some((b) => b.type === "shortRecall")).toBe(true);
    }
    expect(Object.keys(representativeLessons)).toHaveLength(6);
    for (const l of Object.values(representativeLessons))
      for (const b of l!.blocks)
        if (b.type === "sourceContext")
          for (const id of b.sourceIds)
            expect(
              sources.some((s) => s.id === id),
              id,
            ).toBe(true);
  });
  it("adds multiple concepts once and preserves older saved progress", () => {
    const old = finishLesson(emptyState, "foundations-islam");
    const next = finishLesson(old, "hadith-hadith");
    expect(memoryConcepts(next)).toEqual(
      expect.arrayContaining(["islam", "hadith", "isnad", "matn"]),
    );
    expect(next.journeyProgress.hadith).toBe(1);
    expect(finishLesson(next, "hadith-hadith")).toBe(next);
    expect(next.completedLessons["foundations-islam"]).toBeTruthy();
    expect(stateSchema.parse(next)).toEqual(next);
  });
  it("advances stages only from real lesson completion", () => {
    const j = journeys.find((j) => j.id === "hadith")!;
    let s = finishLesson(emptyState, "hadith-hadith");
    expect(journeyStages(j, s)[0].complete).toBe(false);
    s = finishLesson(s, "hadith-sunnah");
    expect(journeyStages(j, s)[0].complete).toBe(true);
    expect(journeyStages(j, s)[1].done).toBe(0);
  });
  it("supports a middle confidence and truthful recommendation reasons", () => {
    const s = review(
      finishLesson(emptyState, "hadith-hadith"),
      "isnad",
      "mostly",
    );
    expect(s.reviewQueue.find((q) => q.conceptId === "isnad")?.interval).toBe(
      2,
    );
    expect(stateSchema.safeParse(s).success).toBe(true);
    const p = buildProfile({ interests: ["Hadith"] });
    expect(learningReason(p, emptyState)).toContain("Because you chose Hadith");
    expect(learningReason(p, s)).toContain("Continuing");
  });
});
describe("native Give transport", () => {
  it("works without credentials by reporting unconfigured to the demo fallback", async () => {
    const fetcher = vi.fn();
    await expect(fetchCampaigns("", fetcher)).rejects.toThrow("unconfigured");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("validates successful demo data and rejects unpublished live campaigns", async () => {
    const result = () =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            version: 1,
            mode: "demo",
            campaigns: previewAppeals,
          }),
        ),
      );
    expect(
      (await fetchCampaigns("https://qalma.test", result)).campaigns,
    ).toHaveLength(2);
    await expect(
      fetchCampaigns("https://qalma.test", () =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              version: 1,
              mode: "published",
              campaigns: previewAppeals,
            }),
          ),
        ),
      ),
    ).rejects.toThrow();
  });
  it("degrades on server errors and malformed responses", async () => {
    await expect(
      fetchCampaigns("https://qalma.test", () =>
        Promise.resolve(new Response("", { status: 503 })),
      ),
    ).rejects.toThrow();
    await expect(
      fetchCampaigns("https://qalma.test", () =>
        Promise.resolve(new Response("{}")),
      ),
    ).rejects.toThrow();
  });
  it("aborts a stalled backend within six seconds", async () => {
    vi.useFakeTimers();
    const transport: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(new Error("aborted")),
        );
      });
    const pending = expect(
      fetchCampaigns("https://qalma.test", transport),
    ).rejects.toThrow("aborted");
    await vi.advanceTimersByTimeAsync(6000);
    await pending;
    vi.useRealTimers();
  });
});
