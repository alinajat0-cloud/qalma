import { describe, it, expect } from "vitest";
import { curriculum } from "../packages/learning/graph/registry";
import {
  createCurriculumIndex,
  curriculumIndex,
  betaLessonIds,
  getStageProgress,
  getJourneyProgress,
  getSubjectProgress,
  getDomainProgress,
  completionTransitions,
} from "../packages/learning/graph";
import { validateCurriculum } from "../packages/learning/graph/validate";
import {
  getRecommendedPath,
  lessonStates,
} from "../packages/learning/graph/recommend";
import {
  isPlayable,
  isComingSoon,
  isVisible,
} from "../packages/learning/graph/schema";
import {
  buildProfile,
  emptyState,
  stateSchema,
  lessons,
} from "../packages/learning";
import { newMemory } from "../packages/learning/memory/engine";
import { subjectAliases } from "../packages/learning/graph/taxonomy";
import { subjects } from "../packages/learning/graph/legacy-subjects";
const now = new Date("2026-10-27T12:00:00Z");
const fresh = () => stateSchema.parse(emptyState);
const profile = buildProfile({ interests: [] });
const clone = () => structuredClone(curriculum);
const validate = (data = clone()) =>
  validateCurriculum(
    data,
    lessons.map((l) => l.id),
    betaLessonIds,
  );
const recommend = (state = fresh(), data = curriculum, p = profile) =>
  getRecommendedPath({
    state,
    profile: p,
    now,
    index: createCurriculumIndex(data),
  });
function completed(ids: string[]) {
  const s = fresh();
  ids.forEach((id) => (s.completedLessons[id] = "2026-10-26T12:00:00Z"));
  return s;
}
describe("canonical curriculum", () => {
  it("validates all 38 subjects and 20 unchanged live lessons", () => {
    expect(curriculum.subjects).toHaveLength(38);
    expect(curriculum.lessons).toHaveLength(20);
    expect(validate().errors).toEqual([]);
  });
  it("maps every legacy web subject through compatibility aliases", () => {
    for (const s of subjects)
      for (const id of subjectAliases[s.slug])
        expect(curriculumIndex.getSubject(id)).toBeDefined();
  });
  it("exposes all six levels with stable existing IDs", () => {
    const a = curriculumIndex.getCurriculumAncestors("hadith-isnad");
    expect(a.stage?.id).toBe("hadith-1");
    expect(a.journey?.id).toBe("hadith");
    expect(a.subject?.id).toBe("hadith");
    expect(a.domain?.id).toBe("revelation");
    expect(a.lesson?.primaryConceptIds).toEqual(["isnad"]);
  });
  it("has no fake lessons in planned subjects", () => {
    expect(
      curriculum.subjects.filter((s) => s.status === "planned"),
    ).toHaveLength(34);
    expect(curriculumIndex.getSubject("quran")?.journeyIds).toEqual([]);
  });
  it("separates beta release from specialist review", () => {
    const l = curriculum.lessons[0];
    expect(l.editorialStatus).toBe("draft");
    expect(isPlayable(l)).toBe(false);
    expect(curriculumIndex.released(l.id, betaLessonIds)).toBe(true);
  });
  it("never releases a future draft through blanket beta permission", () => {
    const c = clone();
    c.lessons[0].id = "future-lesson";
    const i = createCurriculumIndex(c);
    expect(i.released("future-lesson", betaLessonIds)).toBe(false);
  });
  it("exposes planned visibility without playability", () => {
    const s = curriculum.subjects.find((s) => s.id === "quran")!;
    expect(isVisible(s)).toBe(true);
    expect(isComingSoon(s)).toBe(true);
    expect(isPlayable(s, true)).toBe(false);
  });
  it("provides ordered next utilities", () => {
    expect(curriculumIndex.getNextLesson("hadith-sunnah")?.id).toBe(
      "hadith-isnad",
    );
    expect(curriculumIndex.getNextStage("hadith-0")?.id).toBe("hadith-1");
    expect(curriculumIndex.getNextJourney("foundations")?.id).toBe("character");
  });
});
describe("graph validation", () => {
  it("rejects duplicate IDs", () => {
    const c = clone();
    c.subjects.push(c.subjects[0]);
    expect(validate(c).errors.join()).toMatch(/Duplicate/);
  });
  it("rejects duplicate scoped order", () => {
    const c = clone();
    c.stages[1].order = 0;
    expect(validate(c).errors.join()).toMatch(/order/);
  });
  it("rejects dangling parents", () => {
    const c = clone();
    c.subjects[0].domainId = "missing";
    expect(validate(c).errors.join()).toMatch(/domain/);
  });
  it("rejects dangling lesson IDs", () => {
    const c = clone();
    c.stages[0].lessons[0].lessonId = "missing";
    expect(validate(c).errors.join()).toMatch(/Invalid lesson/);
  });
  it("rejects unmapped live lessons", () => {
    const c = clone();
    c.lessons.pop();
    expect(validate(c).errors.join()).toMatch(/Unmapped/);
  });
  it("rejects multiple lesson memberships", () => {
    const c = clone();
    c.stages[1].lessons.push({
      lessonId: "foundations-islam",
      order: 2,
      required: true,
    });
    expect(validate(c).errors.join()).toMatch(/exactly one/);
  });
  it("rejects unknown concepts and prerequisites", () => {
    const c = clone();
    c.lessons[0].primaryConceptIds = ["missing"];
    c.lessons[1].prerequisites = [{ conceptId: "invalid", mode: "required" }];
    expect(validate(c).errors.join()).toMatch(/Missing concept/);
    expect(validate(c).errors.join()).toMatch(/Invalid prerequisite/);
  });
  it("detects concept cycles", () => {
    const c = clone();
    c.lessons[0].prerequisites = [{ conceptId: "iman", mode: "required" }];
    c.lessons[1].prerequisites = [{ conceptId: "islam", mode: "required" }];
    expect(validate(c).errors.join()).toMatch(/Prerequisite cycle/);
  });
  it("detects explicit journey cycles", () => {
    const c = clone();
    c.journeys.find((j) => j.id === "schools")!.recommendedNextJourneyIds = [
      "foundations",
    ];
    expect(validate(c).errors.join()).toMatch(/Journey cycle/);
  });
  it("rejects unavailable dependency providers", () => {
    const c = clone();
    c.lessons[0].status = "planned";
    c.lessons[1].prerequisites = [{ conceptId: "islam", mode: "required" }];
    expect(validate(c).errors.join()).toMatch(/Unavailable prerequisite/);
  });
  it("rejects empty released stages", () => {
    const c = clone();
    c.stages[0].lessons = [];
    expect(validate(c).errors.join()).toMatch(/Empty released/);
  });
});
describe("derived progress", () => {
  it("completes a stage from required lessons", () => {
    expect(
      getStageProgress(completed(["foundations-islam"]), "foundations-0", now)
        .complete,
    ).toBe(false);
    expect(
      getStageProgress(
        completed(["foundations-islam", "foundations-iman"]),
        "foundations-0",
        now,
      ).complete,
    ).toBe(true);
  });
  it("optional membership does not block completion or recommendation", () => {
    const c = clone();
    c.stages[0].lessons[1].required = false;
    const s = completed(["foundations-islam"]);
    expect(
      getStageProgress(s, "foundations-0", now, createCurriculumIndex(c))
        .complete,
    ).toBe(true);
    expect(recommend(s, c).recommendedLearning?.lessonId).toBe(
      "foundations-tawhid",
    );
  });
  it("journey completion survives memory decay", () => {
    const s = completed(
      lessons.filter((l) => l.journey === "foundations").map((l) => l.id),
    );
    expect(
      getJourneyProgress(s, "foundations", new Date("2040-01-01")).complete,
    ).toBe(true);
    expect(getSubjectProgress(s, "foundations", now).complete).toBe(true);
    expect(getDomainProgress(s, "foundations", now).complete).toBe(false);
  });
  it("emits one-shot transitions by comparing snapshots", () => {
    const after = completed(["foundations-islam", "foundations-iman"]);
    expect(completionTransitions(fresh(), after, now).stageIds).toEqual([
      "foundations-0",
    ]);
    expect(completionTransitions(after, after, now).stageIds).toEqual([]);
  });
});
describe("deterministic recommendations", () => {
  it("starts a new learner in foundations", () =>
    expect(recommend().recommendedLearning?.lessonId).toBe(
      "foundations-islam",
    ));
  it("resumes an active optional exploration first", () => {
    const s = fresh();
    s.activeLesson = {
      lessonId: "character-sabr",
      blockId: "context",
      depth: "deeper",
      newToTerminology: false,
    };
    expect(recommend(s).recommendedLearning?.type).toBe("resume");
    expect(recommend(s).recommendedLearning?.lessonId).toBe("character-sabr");
  });
  it("continues within a stage", () =>
    expect(
      recommend(completed(["foundations-islam"])).recommendedLearning?.lessonId,
    ).toBe("foundations-iman"));
  it("advances to the next stage", () =>
    expect(
      recommend(completed(["foundations-islam", "foundations-iman"]))
        .recommendedLearning?.stageId,
    ).toBe("foundations-1"));
  it("uses explicit cross-journey continuation", () =>
    expect(
      recommend(
        completed(
          lessons.filter((l) => l.journey === "foundations").map((l) => l.id),
        ),
      ).recommendedLearning?.journeyId,
    ).toBe("character"));
  it("suggests soft prerequisite review without locking", () => {
    const c = clone();
    c.lessons[0].prerequisites = [{ conceptId: "hadith", mode: "recommended" }];
    const r = recommend(fresh(), c);
    expect(r.recommendedLearning?.lessonId).toBe("foundations-islam");
    expect(r.suggestedReviewConceptIds).toEqual(["hadith"]);
    expect(r.blockedBy).toEqual([]);
  });
  it("skips hard-blocked lessons but keeps exploration available", () => {
    const c = clone();
    c.lessons[0].prerequisites = [{ conceptId: "hadith", mode: "required" }];
    expect(recommend(fresh(), c).recommendedLearning?.lessonId).toBe(
      "foundations-iman",
    );
    expect(
      lessonStates(
        "foundations-islam",
        fresh(),
        undefined,
        now,
        createCurriculumIndex(c),
      ),
    ).toContain("locked");
  });
  it("consumes Stage 2 developing readiness", () => {
    const c = clone();
    c.lessons[0].prerequisites = [
      { conceptId: "hadith", mode: "required", minimumState: "developing" },
    ];
    const s = fresh();
    s.conceptMemory.hadith = {
      ...newMemory("hadith", now.toISOString()),
      successfulEvidenceCount: 1,
    };
    expect(recommend(s, c).recommendedLearning?.lessonId).toBe(
      "foundations-islam",
    );
  });
  it("skips coming-soon content even when active", () => {
    const c = clone();
    c.lessons[0].status = "coming_soon";
    const s = fresh();
    s.activeLesson = {
      lessonId: "foundations-islam",
      blockId: "opening",
      depth: "foundation",
      newToTerminology: true,
    };
    expect(recommend(s, c).recommendedLearning?.lessonId).toBe(
      "foundations-iman",
    );
  });
  it("keeps depth-independent placement and unchanged state", () => {
    const s = completed(["foundations-islam"]),
      before = JSON.stringify(s);
    for (const contentDepth of ["foundation", "comfortable", "deeper"] as const)
      expect(
        recommend(s, curriculum, { ...profile, contentDepth })
          .recommendedLearning?.lessonId,
      ).toBe("foundations-iman");
    expect(JSON.stringify(s)).toBe(before);
  });
  it("is deterministic after persistence round-trip", () => {
    const s = completed(["foundations-islam"]);
    expect(recommend(stateSchema.parse(JSON.parse(JSON.stringify(s))))).toEqual(
      recommend(s),
    );
  });
  it("keeps review separate from learning selection", () => {
    const s = fresh();
    s.conceptMemory.hadith = newMemory("hadith", "2026-10-20");
    const r = recommend(s);
    expect(r.recommendedLearning?.lessonId).toBe("foundations-islam");
    expect(r.recommendedReview.length).toBeGreaterThan(0);
  });
  it("ignores optional journeys in the guided route", () => {
    const c = clone();
    c.journeys[0].optional = true;
    expect(recommend(fresh(), c).recommendedLearning?.journeyId).not.toBe(
      "foundations",
    );
  });
});

describe("release and progression boundaries", () => {
  it("exposes hard blockers when no eligible lesson remains", () => {
    const c = clone();
    c.lessons.forEach(
      (l) =>
        (l.prerequisites = [
          { conceptId: "islam", mode: "required", minimumState: "familiar" },
        ]),
    );
    const r = recommend(fresh(), c);
    expect(r.recommendedLearning).toBeNull();
    expect(r.blockedBy.length).toBeGreaterThan(0);
    expect(r.complete).toBe(false);
  });
  it("skips a non-playable parent", () => {
    const c = clone();
    c.journeys[0].status = "planned";
    expect(recommend(fresh(), c).recommendedLearning?.journeyId).not.toBe(
      "foundations",
    );
  });
  it("completed active lessons advance rather than resume", () => {
    const s = completed(["foundations-islam"]);
    s.activeLesson = {
      lessonId: "foundations-islam",
      blockId: "opening",
      depth: "foundation",
      newToTerminology: true,
    };
    expect(recommend(s).recommendedLearning?.lessonId).toBe("foundations-iman");
    expect(recommend(s).recommendedLearning?.type).toBe("lesson");
  });
  it("optional stages do not block journey completion", () => {
    const c = clone();
    c.stages[2].optional = true;
    const s = completed([
      "foundations-islam",
      "foundations-iman",
      "foundations-tawhid",
      "foundations-niyyah",
    ]);
    expect(
      getJourneyProgress(s, "foundations", now, createCurriculumIndex(c))
        .complete,
    ).toBe(true);
    expect(recommend(s, c).recommendedLearning?.journeyId).toBe("character");
  });
  it("display renames preserve placement", () => {
    const c = clone();
    c.journeys[0].title = "Renamed";
    c.stages[0].title = "Renamed stage";
    expect(recommend(fresh(), c).recommendedLearning?.lessonId).toBe(
      recommend().recommendedLearning?.lessonId,
    );
  });
});

it("lesson-level optional flags cannot block a required stage", () => {
  const c = clone();
  c.lessons[1].optional = true;
  const s = completed(["foundations-islam"]);
  expect(
    getStageProgress(s, "foundations-0", now, createCurriculumIndex(c))
      .complete,
  ).toBe(true);
  expect(recommend(s, c).recommendedLearning?.lessonId).toBe(
    "foundations-tawhid",
  );
});
it("an optional-only nonempty stage does not block required progress", () => {
  const c = clone();
  c.stages[0].lessons.forEach((m) => (m.required = false));
  expect(
    getStageProgress(fresh(), "foundations-0", now, createCurriculumIndex(c))
      .complete,
  ).toBe(true);
});
