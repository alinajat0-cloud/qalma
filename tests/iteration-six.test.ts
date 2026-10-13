import { describe, expect, it } from "vitest";
import {
  splitTermText,
  findTerm,
  glossary,
  termsIn,
} from "../src/lib/learning/glossary";
import { dailyForDate, dailyItems } from "../src/lib/learning/daily";
import { subjects } from "../src/lib/learning/subjects";
import { topics, briefs, getSources } from "../src/lib/content/corpus";
import { retrieveAnswer } from "../src/lib/content/retrieve";
import {
  createTermRecall,
  groundedQuestion,
  parseRecall,
  recallFeedback,
} from "../src/lib/recall/engine";
import { previewAppeals, importKnownAppeal } from "../src/lib/giving/appeals";
import {
  fundraiserSchema,
  fundraiserFreshness,
  canPublish,
  checkoutUrl,
  progressPercent,
  providerForUrl,
} from "../src/lib/giving/model";
import { privacyDefaults, analyticsEvents } from "../src/lib/privacy/analytics";
const today = new Date("2026-10-11T12:00:00Z");
describe("Learning discovery and citation integrity", () => {
  it("makes only whole terms interactive and preserves article text", () => {
    const text = "Nurture dhikr, not a lightbulb. ذكر and taqwā.";
    const parts = splitTermText(text);
    expect(parts.map((p) => p.text).join("")).toBe(text);
    expect(parts.filter((p) => p.term).map((p) => p.term?.id)).toEqual([
      "dhikr",
      "dhikr",
      "taqwa",
    ]);
  });
  it.each([
    ["fate", "free-will-qadr"],
    ["destiny", "free-will-qadr"],
    ["schools of law", "madhhab"],
    ["remembering Allah", "dhikr"],
  ])("maps %s to %s", (q, slug) =>
    expect(retrieveAnswer(q).topic?.slug).toBe(slug),
  );
  it.each([
    ["ذِكْر", "dhikr"],
    ["Taqwā", "taqwa"],
    ["bid’ah", "bidah"],
    ["ijmāʿ", "ijma"],
  ])("recognises %s", (input, id) => expect(findTerm(input)?.id).toBe(id));
  it("matches terms without inventing unknown entries or partial words", () => {
    expect(findTerm("unlisted belief")).toBeUndefined();
    expect(termsIn("nurture")).toEqual([]);
    expect(termsIn("Understand dhikr and taqwa.").map((t) => t.id)).toEqual([
      "dhikr",
      "taqwa",
    ]);
  });
  it("links subjects and glossary to real content and sources", () => {
    for (const subject of subjects) {
      for (const slug of subject.topics)
        expect(topics.some((t) => t.slug === slug)).toBe(true);
      for (const id of subject.terms) expect(findTerm(id)).toBeDefined();
    }
    for (const term of glossary) {
      expect(getSources(term.sourceIds)).toHaveLength(term.sourceIds.length);
      expect(term.root).toMatch(/[\u0600-\u06ff]|Etymology disputed|Loanword/);
      for (const id of term.related) expect(findTerm(id)).toBeDefined();
    }
  });
  it("rotates one daily item predictably without invented quotations", () => {
    expect(dailyForDate("2026-10-11")).toEqual(dailyForDate("2026-10-17"));
    expect(dailyForDate("2026-10-11")).not.toEqual(dailyForDate("2026-10-12"));
    for (const item of dailyItems) {
      expect(briefs.some((b) => b.id === item.brief)).toBe(true);
      expect(item.source.length).toBeGreaterThan(10);
    }
  });
  it("grounds glossary recall and rejects tampered answers or citations", () => {
    const term = findTerm("dhikr")!;
    const [q] = createTermRecall(term, today);
    expect(groundedQuestion(q)).toBe(true);
    expect(parseRecall(JSON.stringify([q]))).toHaveLength(1);
    expect(
      groundedQuestion({ ...q, passage: "An unsupported spiritual claim" }),
    ).toBe(false);
    expect(groundedQuestion({ ...q, sourceIds: ["imaginary-scripture"] })).toBe(
      false,
    );
    expect(recallFeedback(q, "I remember the meaning", false).model).toBe(
      q.passage,
    );
  });
});
describe("Giving safeguards", () => {
  it("imports checked metadata as an unverified draft, never as approval", () => {
    const record = importKnownAppeal(previewAppeals[0].sourceUrl)!;
    expect(record.state).toBe("draft");
    expect(record.verification).toBe("unverified");
    expect(canPublish(record, today)).toBe(false);
    expect(importKnownAppeal("https://unapproved.example/appeal")).toBeNull();
  });
  it("does not fabricate progress for unknown or stale totals", () => {
    const f = previewAppeals[0];
    expect(progressPercent(f, today)).toBeNull();
    expect(
      progressPercent(
        { ...f, dataMode: "manual", amountRaised: 25, target: 100 },
        today,
      ),
    ).toBe(25);
    expect(
      progressPercent(
        {
          ...f,
          dataMode: "manual",
          amountRaised: 25,
          target: 100,
          lastVerified: "2026-09-01",
        },
        today,
      ),
    ).toBeNull();
    expect(
      fundraiserFreshness({ ...f, lastVerified: "2026-12-01" }, today),
    ).toBe("needs_review");
    expect(fundraiserFreshness({ ...f, endDate: "2026-10-10" }, today)).toBe(
      "needs_review",
    );
  });
  it("requires fresh verification, human approval and a real provider destination", () => {
    const f = { ...previewAppeals[0], state: "approved" as const };
    expect(canPublish(f, today)).toBe(true);
    expect(canPublish({ ...f, state: "pending_review" }, today)).toBe(false);
    expect(canPublish({ ...f, verification: "unverified" }, today)).toBe(false);
    expect(canPublish({ ...f, dataMode: "live" }, today)).toBe(false);
    expect(canPublish({ ...f, reviewNote: "" }, today)).toBe(false);
    expect(checkoutUrl(f)).toBe(f.sourceUrl);
  });
  it.each([
    "javascript:alert(1)",
    "http://www.unicef.org.uk/donate",
    "https://www.unicef.org.uk.evil.example/donate",
    "https://secret@www.unicef.org.uk/donate",
    "https://www.unicef.org.uk/donate?next=https://evil.example",
    "https://127.0.0.1/",
    "https://www.unicef.org.uk:8080/a",
  ])("rejects unsafe checkout %s", (url) =>
    expect(providerForUrl(url)).toBeNull(),
  );
  it("validates record consistency and image reuse metadata", () => {
    const f = previewAppeals[0];
    expect(fundraiserSchema.safeParse(f).success).toBe(true);
    expect(
      fundraiserSchema.safeParse({ ...f, provider: "Unknown" }).success,
    ).toBe(false);
    expect(
      fundraiserSchema.safeParse({ ...f, amountRaised: 500 }).success,
    ).toBe(false);
    expect(
      fundraiserSchema.safeParse({ ...f, coverImage: "/images/appeal.webp" })
        .success,
    ).toBe(false);
    expect(
      fundraiserSchema.safeParse({
        ...f,
        coverImage: "https://tracking.example/a.jpg",
        imageLicence: "unknown",
      }).success,
    ).toBe(false);
  });
});
describe("Private by default", () => {
  it("does not enable diagnostics or religious advertising profiles", () => {
    expect(privacyDefaults.analyticsEnabled).toBe(false);
    expect(privacyDefaults.advertisingProfiles).toBe(false);
    expect(privacyDefaults.journal).toBe("private");
    expect(privacyDefaults.recallHistory).toBe("private");
    expect(new Set(analyticsEvents).size).toBe(17);
  });
});
