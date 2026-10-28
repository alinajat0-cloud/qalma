import { describe, it, expect } from "vitest";
import {
  buildProfile,
  emptyState,
  stateSchema,
  profileSchema,
} from "../packages/learning";
import {
  freshOnboardingProfile,
  normalizePreferences,
  completeOnboarding,
  getOnboardingRecommendation,
  learnerDestination,
  exploreJourney,
  lessonVisitCursor,
  onboardingPages,
} from "../packages/learning/product/preferences";
import { getTodayModel } from "../packages/learning/product/today";
import {
  getLearnModel,
  getSubjectModel,
  getJourneySummary,
} from "../packages/learning/product/discovery";
import { getLibraryModel } from "../packages/learning/product/library";
import { curriculum } from "../packages/learning/graph/registry";
import { createCurriculumIndex } from "../packages/learning/graph";
import { getRecommendedPath } from "../packages/learning/graph/recommend";
import { newMemory } from "../packages/learning/memory/engine";
import {
  learningEventSchema,
  emitLearningEvent,
} from "../packages/learning/analytics";
const now = new Date("2026-10-27T12:00:00Z"),
  fresh = () => stateSchema.parse(emptyState),
  profile = buildProfile({ interests: [] });
const today = (
  s = fresh(),
  p = profile,
  index = createCurriculumIndex(curriculum),
) => getTodayModel({ state: s, profile: p, now, index });
const completed = (ids: string[], at = now.toISOString()) => {
  const s = fresh();
  ids.forEach((id) => (s.completedLessons[id] = at));
  return s;
};
const cursor = {
  lessonId: "foundations-iman",
  blockId: "term",
  depth: "foundation" as const,
  newToTerminology: true,
};
describe("onboarding and privacy-safe migration", () => {
  it("fresh learner enters onboarding while loading stays loading", () => {
    expect(learnerDestination(false, null)).toBe("loading");
    expect(learnerDestination(true, null)).toBe("onboarding");
    expect(learnerDestination(true, freshOnboardingProfile())).toBe(
      "onboarding",
    );
  });
  it("has six stable illustration hooks but no imported artwork", () => {
    expect(onboardingPages).toHaveLength(6);
    expect(onboardingPages[4].body).toContain("drafts");
  });
  it("skip interests uses the configured foundations journey", () =>
    expect(
      getOnboardingRecommendation(freshOnboardingProfile(), fresh(), now)
        .recommendedLearning?.journeyId,
    ).toBe("foundations"));
  it("canonical playable interests inform a new start through Stage 3", () => {
    const p = { ...freshOnboardingProfile(), interestedSubjectIds: ["hadith"] };
    const r = getOnboardingRecommendation(p, fresh(), now);
    expect(r.recommendedLearning?.journeyId).toBe("hadith");
    expect(r).toEqual(
      getRecommendedPath({
        profile: {
          ...normalizePreferences(p),
          primaryJourney: "",
          activeJourneys: [],
        },
        state: fresh(),
        now,
      }),
    );
  });
  it("planned interests never launch placeholders", () =>
    expect(
      getOnboardingRecommendation(
        { ...freshOnboardingProfile(), interestedSubjectIds: ["quran"] },
        fresh(),
        now,
      ).recommendedLearning?.journeyId,
    ).toBe("foundations"));
  it("requires adult beta confirmation", () =>
    expect(() =>
      completeOnboarding(freshOnboardingProfile(), fresh(), now),
    ).toThrow(/Adult/));
  it("completion persists depth, experience, interests and launch destination", () => {
    const p = completeOnboarding(
      {
        ...freshOnboardingProfile(),
        onboardingAdultConfirmed: true,
        contentDepth: "deeper",
        learnerExperience: "deeper",
        interestedSubjectIds: ["hadith"],
      },
      fresh(),
      now,
    );
    const restored = profileSchema.parse(JSON.parse(JSON.stringify(p)));
    expect(restored.contentDepth).toBe("deeper");
    expect(restored.learnerExperience).toBe("deeper");
    expect(restored.interestedSubjectIds).toEqual(["hadith"]);
    expect(restored.primaryJourney).toBe("hadith");
    expect(learnerDestination(true, restored)).toBe("today");
  });
  it("legacy learners are not forced through onboarding", () => {
    const p = normalizePreferences(profile);
    expect(p.onboardingComplete).toBe(true);
    expect(p.legacyOnboardingMigration).toBe(true);
    expect(p.onboardingAdultConfirmed).toBe(true);
  });
  it("preference edits preserve existing learning and main path", () => {
    const s = completed(["foundations-islam"]);
    s.activeLesson = cursor;
    s.conceptMemory.islam = newMemory("islam", now.toISOString());
    const before = JSON.stringify(s);
    const p = completeOnboarding(
      {
        ...normalizePreferences(profile),
        contentDepth: "deeper",
        interestedSubjectIds: ["hadith"],
      },
      s,
      now,
    );
    expect(p.primaryJourney).toBe("foundations");
    expect(JSON.stringify(s)).toBe(before);
    expect(
      getOnboardingRecommendation(p, s, now).recommendedLearning?.lessonId,
    ).toBe(cursor.lessonId);
  });
  it("invalid IDs are removed and missing primary falls back", () => {
    const p = normalizePreferences({
      ...profile,
      primaryJourney: "missing",
      interestedSubjectIds: ["invalid", "law", "hadith"],
      preferredJourneyIds: ["missing", "hadith"],
      activeJourneys: ["invalid"],
    });
    expect(p.primaryJourney).toBe("foundations");
    expect(p.interestedSubjectIds).toContain("madhhabs");
    expect(p.interestedSubjectIds).not.toContain("invalid");
    expect(p.preferredJourneyIds).toEqual(["hadith"]);
    expect(p.activeJourneys).toEqual([]);
  });
  it("interrupted onboarding remains incomplete after restoration", () => {
    const p = profileSchema.parse({
      ...freshOnboardingProfile(),
      onboardingStep: 4,
    });
    expect(learnerDestination(true, p)).toBe("onboarding");
    expect(p.onboardingStep).toBe(4);
  });
});
describe("finite Today model", () => {
  it("has one new learning action", () => {
    const m = today();
    expect(m.kind).toBe("new_learning");
    expect(m.primaryAction).toEqual({
      kind: "lesson",
      lessonId: "foundations-islam",
      label: "Start next lesson",
    });
  });
  it("resumes an unfinished active lesson", () => {
    const s = fresh();
    s.activeLesson = cursor;
    expect(today(s).kind).toBe("resume_learning");
    expect(today(s).primaryAction?.kind).toBe("lesson");
  });
  it("keeps ordinary due Review secondary to learning", () => {
    const s = fresh();
    s.conceptMemory.islam = newMemory(
      "islam",
      "2026-10-20",
      "foundations-islam",
    );
    const m = today(s);
    expect(m.kind).toBe("learning_plus_review");
    expect(m.primaryAction?.kind).toBe("lesson");
    expect(m.reviewAction?.kind).toBe("review");
  });
  it("switches to bounded Review after the daily lesson", () => {
    const s = completed(["foundations-islam"]);
    s.conceptMemory.islam = newMemory(
      "islam",
      "2026-10-20",
      "foundations-islam",
    );
    expect(today(s).kind).toBe("review_priority");
    expect(today(s).primaryAction?.kind).toBe("review");
  });
  it("can finish for today without demanding another lesson", () => {
    const m = today(completed(["foundations-islam"]));
    expect(m.kind).toBe("done_today");
    expect(m.primaryAction).toBeNull();
    expect(m.completedToday).toBe(true);
  });
  it("acknowledges a real stage completion", () => {
    const m = today(completed(["foundations-islam", "foundations-iman"]));
    expect(m.kind).toBe("stage_complete");
    expect(m.completionEvent?.id).toBe("foundations-0");
    expect(m.completedToday).toBe(true);
    expect(m.primaryAction).toBeNull();
  });
  it("acknowledges journey completion without starting the next", () => {
    const s = completed(
      curriculum.lessons
        .filter((l) => l.id.startsWith("foundations-"))
        .map((l) => l.id),
    );
    const m = today(s);
    expect(m.kind).toBe("journey_complete");
    expect(m.nextLearning?.journeyId).toBe("character");
    expect(s.activeLesson).toBeNull();
  });
  it("resumes active learning even after a lesson today", () => {
    const s = completed(["foundations-islam"]);
    s.activeLesson = cursor;
    expect(today(s).kind).toBe("resume_learning");
  });
  it("does not replay yesterday's completion acknowledgement", () => {
    const m = today(
      completed(["foundations-islam", "foundations-iman"], "2026-10-26"),
    );
    expect(m.completionEvent).toBeUndefined();
    expect(m.primaryAction?.kind).toBe("lesson");
  });
  it("uses review first for genuine hard blockers", () => {
    const c = structuredClone(curriculum);
    c.lessons.forEach(
      (l) =>
        (l.prerequisites = [
          { conceptId: "islam", mode: "required", minimumState: "familiar" },
        ]),
    );
    const s = fresh();
    s.conceptMemory.islam = newMemory(
      "islam",
      "2026-10-20",
      "foundations-islam",
    );
    expect(today(s, profile, createCurriculumIndex(c)).kind).toBe(
      "review_priority",
    );
  });
  it("soft prerequisites do not replace learning", () => {
    const c = structuredClone(curriculum);
    c.lessons[0].prerequisites = [{ conceptId: "iman", mode: "recommended" }];
    const m = today(fresh(), profile, createCurriculumIndex(c));
    expect(m.primaryAction?.kind).toBe("lesson");
    expect(m.suggestedReviewConceptIds).toContain("iman");
  });
  it("handles no released content", () => {
    const c = structuredClone(curriculum);
    c.lessons.forEach((l) => (l.status = "coming_soon"));
    const m = today(fresh(), profile, createCurriculumIndex(c));
    expect(m.kind).toBe("no_playable_content");
    expect(m.primaryAction).toBeNull();
  });
  it("does not flash empty content during hydration", () =>
    expect(
      getTodayModel({ state: fresh(), profile: null, now, ready: false }).kind,
    ).toBe("loading"));
  it("has deterministic output", () => expect(today()).toEqual(today()));
  it("invalid primary preferences fall back safely", () =>
    expect(
      today(fresh(), { ...profile, primaryJourney: "unknown" }).primaryAction
        ?.kind,
    ).toBe("lesson"));
});
describe("Learn discovery and exploration", () => {
  it("exposes all eight domains and 38 subjects", () => {
    const m = getLearnModel(profile, fresh(), now);
    expect(m.domains).toHaveLength(8);
    expect(m.subjects).toHaveLength(38);
    expect(m.comingSoon).toHaveLength(34);
  });
  it("filters a selected domain without rendering all subjects", () => {
    const m = getLearnModel(profile, fresh(), now, "revelation");
    expect(m.subjects.every((s) => s.domainId === "revelation")).toBe(true);
    expect(m.subjects).toHaveLength(4);
  });
  it("planned subjects have no Start destination or fake lesson count", () => {
    const s = getSubjectModel("quran", fresh(), now)!;
    expect(s.comingSoon).toBe(true);
    expect(s.journeys).toEqual([]);
  });
  it("playable journey summary exposes truthful draft status and progress", () => {
    const j = getJourneySummary("hadith", completed(["hadith-hadith"]), now)!;
    expect(j.completed).toBe(1);
    expect(j.editorialStatus).toBe("draft");
    expect(j.nextLessonId).toBe("hadith-sunnah");
  });
  it("preserves compatibility aliases", () =>
    expect(getSubjectModel("law", fresh(), now)?.id).toBe("madhhabs"));
  it("unknown subject or journey is safe", () => {
    expect(getSubjectModel("missing", fresh(), now)).toBeNull();
    expect(getJourneySummary("missing", fresh(), now)).toBeNull();
  });
  it("exploration adds active journey without replacing primary", () => {
    const p = exploreJourney(profile, "hadith");
    expect(p.primaryJourney).toBe("foundations");
    expect(p.activeJourneys).toContain("hadith");
  });
  it("main path switching is deliberate", () =>
    expect(exploreJourney(profile, "hadith", true).primaryJourney).toBe(
      "hadith",
    ));
  it("cannot explore unavailable content", () => {
    const c = structuredClone(curriculum);
    c.journeys.find((j) => j.id === "hadith")!.status = "planned";
    expect(
      exploreJourney(profile, "hadith", true, createCurriculumIndex(c)),
    ).toEqual(profile);
  });
  it("does not recommend planned interest choices", () =>
    expect(
      getLearnModel(
        { ...profile, interestedSubjectIds: ["quran"] },
        fresh(),
        now,
      ).recommended?.playable,
    ).toBe(true));
});
describe("learner-owned Library", () => {
  it("fresh archive contains no discovery feed", () => {
    const m = getLibraryModel(profile, fresh(), now);
    expect(m.completed).toEqual([]);
    expect(m.saved).toEqual([]);
    expect(m.readyToReview).toEqual([]);
    expect(m.empty.completed).toContain("Lessons you complete");
  });
  it("shows an active unfinished lesson", () => {
    const s = fresh();
    s.activeLesson = cursor;
    expect(getLibraryModel(profile, s, now).inProgress[0].id).toBe(
      cursor.lessonId,
    );
  });
  it("shows real completion and reliable existing saves", () => {
    const s = completed(["foundations-islam"]);
    s.savedItems = ["hadith-hadith", "missing"];
    const m = getLibraryModel(profile, s, now);
    expect(m.completed.map((l) => l.id)).toEqual(["foundations-islam"]);
    expect(m.saved.map((l) => l.id)).toEqual(["hadith-hadith"]);
  });
  it("reopening learned content preserves an unfinished cursor", () => {
    const s = completed(["foundations-islam"]);
    s.activeLesson = cursor;
    expect(
      lessonVisitCursor(s, { ...cursor, lessonId: "foundations-islam" }),
    ).toEqual(cursor);
    expect(s.completedLessons["foundations-islam"]).toBe(now.toISOString());
  });
  it("new exploration can become the active lesson", () =>
    expect(lessonVisitCursor(fresh(), cursor)).toEqual(cursor));
  it("labels due memory without exposing numeric strength", () => {
    const s = fresh();
    s.conceptMemory.islam = newMemory(
      "islam",
      "2026-10-20",
      "foundations-islam",
    );
    const c = getLibraryModel(profile, s, now).readyToReview[0];
    expect(c.label).toBe("Ready to revisit");
    expect(c).not.toHaveProperty("strength");
  });
  it("surfaces recent strengthening without giant attempt logs", () => {
    const s = fresh();
    s.conceptMemory.islam = {
      ...newMemory("islam", now.toISOString(), "foundations-islam"),
      nextReviewAt: "2026-11-01",
    };
    s.reviewHistory = [
      { conceptId: "islam", at: now.toISOString(), confidence: "comfortable" },
    ];
    expect(
      getLibraryModel(profile, s, now).recentlyStrengthened.map((c) => c.id),
    ).toEqual(["islam"]);
  });
  it("memory decay cannot remove learned lessons", () => {
    const s = completed(["foundations-islam"]);
    s.conceptMemory.islam = newMemory(
      "islam",
      "2026-10-01",
      "foundations-islam",
    );
    expect(
      getLibraryModel(profile, s, new Date("2040-01-01")).completed,
    ).toHaveLength(1);
  });
  it("filters by owned Journey", () => {
    const s = completed(["foundations-islam", "hadith-hadith"]);
    expect(
      getLibraryModel(profile, s, now, "hadith").completed.map((l) => l.id),
    ).toEqual(["hadith-hadith"]);
  });
  it("loading stays distinct from empty archive", () =>
    expect(getLibraryModel(null, fresh(), now, undefined, false).loading).toBe(
      true,
    ));
});
describe("surface separation and analytics", () => {
  it("Today action, Learn breadth and Library ownership are separate contracts", () => {
    expect(today()).toHaveProperty("primaryAction");
    expect(getLearnModel(profile, fresh(), now).subjects).toHaveLength(38);
    expect(getLibraryModel(profile, fresh(), now)).not.toHaveProperty(
      "subjects",
    );
  });
  it("events stay opt-in and reject sensitive payloads", () => {
    const events: unknown[] = [];
    emitLearningEvent({ name: "onboarding_completed" }, false, (e) =>
      events.push(e),
    );
    expect(events).toEqual([]);
    expect(
      learningEventSchema.safeParse({
        name: "onboarding_interest_selected",
        interests: ["aqidah"],
        reflection: "private",
      }).success,
    ).toBe(false);
  });
});

it("malformed preferences recover without touching separate progress", () => {
  const p = normalizePreferences(
    profileSchema.parse({
      ...profile,
      primaryJourney: undefined,
      contentDepth: "invalid",
      interestedSubjectIds: ["unknown"],
      activeJourneys: null,
    }),
  );
  expect(p.primaryJourney).toBe("foundations");
  expect(p.contentDepth).toBe("foundation");
  expect(p.interestedSubjectIds).toEqual([]);
});
it("Library journey filters remain available after narrowing results", () => {
  const s = completed(["foundations-islam", "hadith-hadith"]);
  const p = { ...profile, activeJourneys: [] };
  expect(getLibraryModel(p, s, now, "hadith").journeys).toHaveLength(2);
});
it("Journey entry does not bypass a hard prerequisite", () => {
  const c = structuredClone(curriculum);
  c.lessons
    .filter((l) => l.id.startsWith("hadith-"))
    .forEach(
      (l) =>
        (l.prerequisites = [
          { conceptId: "islam", mode: "required", minimumState: "familiar" },
        ]),
    );
  expect(
    getJourneySummary("hadith", fresh(), now, createCurriculumIndex(c))
      ?.nextLessonId,
  ).toBeUndefined();
});
it("Review archive disables new practice after the daily budget", () => {
  const s = fresh();
  s.conceptMemory.islam = newMemory("islam", "2026-10-20", "foundations-islam");
  s.reviewHistory = ["islam", "iman", "tawhid", "niyyah", "ihsan"].map(
    (conceptId) => ({
      conceptId,
      at: now.toISOString(),
      confidence: "comfortable" as const,
    }),
  );
  expect(getLibraryModel(profile, s, now).readyToReview[0].reviewable).toBe(
    false,
  );
});
