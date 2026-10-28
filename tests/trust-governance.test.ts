import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  trustData,
  getTrustSummary,
  getSourceContext,
  getSourceDependents,
  getPermittedKnowledgeContext,
  transitionEditorial,
  publishContent,
  riskyLanguageWarnings,
  editorialQueue,
} from "../packages/learning/governance/service";
import {
  createTrustIndex,
  canAccessContent,
  canPublishContent,
  provenanceBlockers,
  publishingPolicy,
} from "../packages/learning/governance/policy";
import {
  locatorSchema,
  trustDataSchema,
} from "../packages/learning/governance/schema";
import { validateTrust } from "../packages/learning/governance/validate";
import {
  reviseContent,
  retireContent,
  changeSourceStatus,
  captureSnapshot,
} from "../packages/learning/governance/revisions";
import {
  getPublishedTrust,
  canAccessPublishedContent,
} from "../packages/learning/governance/public";
import { lessons } from "../packages/learning/curriculum";
import { curriculum } from "../packages/learning/graph/registry";
import { createCurriculumIndex } from "../packages/learning/graph";
import { getRecommendedPath } from "../packages/learning/graph/recommend";
import { getJourneySummary } from "../packages/learning/product/discovery";
import { getLibraryModel } from "../packages/learning/product/library";
import { reviewCatalog } from "../packages/learning/memory/sessions";
import { buildProfile, emptyState, stateSchema } from "../packages/learning";
const id = "foundations-niyyah";
const action = {
  actorRef: "test-editor",
  human: true as const,
  at: "2026-10-28T12:00:00.000Z",
  basis: "Test-only approval",
};
const copy = () => structuredClone(trustData);
const decision = (d = copy(), target: "beta" | "released" = "released") =>
  canPublishContent(createTrustIndex(d), id, target, true);
function reviewed() {
  const d = copy(),
    c = d.contents.find((c) => c.id === id)!;
  c.editorialStatus = "specialist_reviewed";
  c.provenanceState = "complete";
  d.claims.find((c) => c.lessonId === id)!.editorialStatus = "source_grounded";
  d.issues = d.issues.filter((i) => i.contentId !== id);
  d.reviewers.push({
    id: "test-reviewer",
    role: "Test fixture only",
    qualifications: ["Synthetic test record"],
    privateNotes: "PRIVATE_TEST_SENTINEL",
  });
  for (const kind of ["editorial", "specialist"] as const)
    d.reviews.push({
      id: `test-${kind}`,
      contentId: id,
      contentVersion: c.materialVersion,
      reviewerId: "test-reviewer",
      reviewerRole: "Test",
      kind,
      scope: "full_lesson",
      outcome: "approved",
      reviewedAt: action.at,
      issueIds: [],
      notes: "PRIVATE_TEST_SENTINEL",
    });
  return captureSnapshot(d, id, "Test-only authored content", action);
}
describe("Stage 5 baseline and privacy", () => {
  it("migrates exactly the existing twenty IDs without promoting review", () => {
    expect(trustData.contents.map((c) => c.id).sort()).toEqual(
      lessons.map((l) => l.id).sort(),
    );
    expect(trustData.contents).toHaveLength(20);
    for (const c of trustData.contents) {
      expect(c.editorialStatus).toBe("draft");
      expect(c.releaseStatus).toBe("beta");
      expect(canAccessPublishedContent(c.id)).toBe(true);
      expect(canAccessPublishedContent(c.id, "production")).toBe(false);
    }
    expect(trustData.reviews).toEqual([]);
  });
  it("has four honest partial pilots and no invented complete provenance", () => {
    expect(
      trustData.contents.filter((c) => c.provenanceState === "partial"),
    ).toHaveLength(4);
    expect(
      trustData.contents.some((c) => c.provenanceState === "complete"),
    ).toBe(false);
  });
  it("baseline validates with explicit draft gaps", () => {
    const v = validateTrust(trustData, (id) =>
      lessons.some((l) => l.id === id),
    );
    expect(v.errors).toEqual([]);
    expect(v.warnings.length).toBeGreaterThan(0);
  });
  it("preserves all lesson source relationships", () => {
    for (const c of trustData.contents)
      expect(getPublishedTrust(c.id)?.sources.map((s) => s.source.id)).toEqual(
        c.sourceIds,
      );
  });
  it("never ships internal reviewer data in public projection", () => {
    const text = readFileSync(
      "packages/learning/governance/publication-projection.json",
      "utf8",
    );
    for (const key of [
      "reviewerId",
      "privateNotes",
      "actorRef",
      "humanApproval",
      "issueIds",
    ])
      expect(text).not.toContain(`"${key}"`);
  });
  it("public summary excludes private metadata", () => {
    const text = JSON.stringify(
      getTrustSummary(id, createTrustIndex(reviewed())),
    );
    expect(text).not.toContain("PRIVATE_TEST_SENTINEL");
    expect(text).not.toContain("test-reviewer");
  });
  it("current beta summary is candid", () => {
    const s = getTrustSummary(id);
    expect(s.label).toBe("Beta lesson");
    expect(s.specialistReviewed).toBe(false);
    expect(s.sourceGrounded).toBe(false);
  });
  it("draft Tutor boundary is empty", () =>
    expect(
      getPermittedKnowledgeContext({ lessonId: id, conceptId: "niyyah" })
        .claims,
    ).toEqual([]));
});
describe("publishing boundary", () => {
  it.each(["planned", "internal", "retired"] as const)(
    "%s cannot be learned",
    (status) => {
      const d = copy();
      d.contents.find((c) => c.id === id)!.releaseStatus = status;
      expect(canAccessContent(createTrustIndex(d), id)).toBe(false);
    },
  );
  it("requires explicit publication for beta", () => {
    const d = copy();
    d.publications = d.publications.filter((p) => p.contentId !== id);
    expect(canAccessContent(createTrustIndex(d), id)).toBe(false);
  });
  it("supports disabling beta centrally", () =>
    expect(
      canAccessContent(createTrustIndex(copy()), id, "beta", "learn", true, {
        ...publishingPolicy,
        betaEnabled: false,
      }),
    ).toBe(false));
  it("denies production draft", () => expect(decision().eligible).toBe(false));
  it("denies source-grounded without review", () => {
    const d = reviewed();
    d.contents.find((c) => c.id === id)!.editorialStatus = "source_grounded";
    d.reviews = [];
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "editorial_review_required",
    );
  });
  it("allows a fully reviewed fixture to publish explicitly", () => {
    const d = reviewed();
    expect(decision(d).eligible).toBe(true);
    const result = publishContent(d, id, "released", action, true);
    expect(result.decision.eligible).toBe(true);
    expect(
      canAccessContent(createTrustIndex(result.data), id, "production"),
    ).toBe(true);
  });
  it("specialist review alone never releases", () =>
    expect(
      canAccessContent(createTrustIndex(reviewed()), id, "production"),
    ).toBe(false));
  it("fails closed on bad placement", () =>
    expect(
      canPublishContent(
        createTrustIndex(reviewed()),
        id,
        "released",
        false,
      ).blockers.map((b) => b.code),
    ).toContain("invalid_curriculum_reference"));
  it("blocks accepted blocking issues until resolved", () => {
    const d = reviewed();
    d.issues.push({
      id: "blocking",
      contentId: id,
      severity: "blocking",
      status: "accepted",
      category: "accuracy",
      description: "test",
    });
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "open_blocking_issue",
    );
  });
  it("fails closed on malformed metadata", () => {
    const d = reviewed();
    d.claims.find((c) => c.lessonId === id)!.evidence[0].locator.surah = 999;
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "malformed_trust_data",
    );
  });
  it("detects duplicate IDs", () => {
    const d = reviewed();
    d.sources.push(d.sources[0]);
    expect(decision(d).blockers.map((b) => b.code)).toContain("duplicate_id");
  });
  it("rejects stale snapshots", () => {
    const d = reviewed();
    d.claims.find((c) => c.lessonId === id)!.text += " Changed";
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "claim_snapshot_mismatch",
    );
  });
  it("requires current specialist scopes", () => {
    const d = reviewed();
    d.contents.find((c) => c.id === id)!.sensitiveTopics = ["financial"];
    expect(
      decision(d)
        .blockers.filter((b) => b.code === "specialist_review_required")
        .map((b) => b.referenceId),
    ).toEqual(expect.arrayContaining(["finance", "legal_accuracy"]));
  });
  it("rejects changes-required even beside approval", () => {
    const d = reviewed();
    d.reviews.push({
      ...d.reviews[0],
      id: "reject",
      outcome: "changes_required",
    });
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "review_changes_required",
    );
  });
  it("requires an explicit human action", () =>
    expect(() =>
      publishContent(
        reviewed(),
        id,
        "released",
        { ...action, human: false as never },
        true,
      ),
    ).toThrow("human"));
});
describe("claim provenance", () => {
  it("resolves multiple sources and roles", () => {
    const context = getSourceContext("hadith-isnad", "yaqeen-hadith")!;
    expect(context.relationships[0].role).toBe("supporting");
    expect(context.relationships[0].verified).toBe(false);
  });
  it("reverse lookup retains published versions", () => {
    const result = getSourceDependents("bukhari-1");
    expect(result.claimIds).toContain(id + ":definition");
    expect(result.lessonIds).toContain(id);
    expect(result.publicationIds).toContain(id + ":beta:1");
  });
  it("validates paired Qur’an locators", () => {
    expect(
      locatorSchema.safeParse({ sourceId: "q", surah: 33, ayah: 35 }).success,
    ).toBe(true);
    expect(locatorSchema.safeParse({ sourceId: "q", surah: 33 }).success).toBe(
      false,
    );
    expect(
      locatorSchema.safeParse({ sourceId: "q", surah: 115, ayah: 1 }).success,
    ).toBe(false);
  });
  it("requires claim support", () => {
    const d = reviewed();
    d.claims.find((c) => c.lessonId === id)!.evidence = [];
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "missing_claim_sources",
    );
  });
  it("detects missing sources", () => {
    const d = reviewed();
    d.sources = d.sources.filter((s) => s.id !== "bukhari-1");
    expect(decision(d).blockers.map((b) => b.code)).toContain("missing_source");
  });
  it("source deprecation invalidates trust without destroying history", () => {
    const d = changeSourceStatus(reviewed(), "bukhari-1", "deprecated", action);
    expect(d.contents.find((c) => c.id === id)!.editorialStatus).toBe("draft");
    expect(d.snapshots.length).toBe(reviewed().snapshots.length);
    expect(decision(d).eligible).toBe(false);
  });
  it("flags universal language without rewriting", () => {
    const text = "All scholars agree. Islam says this is the correct view.";
    expect(riskyLanguageWarnings(text)).toHaveLength(3);
    expect(text).toContain("All scholars agree");
  });
  it("does not invent perspectives for educational definitions", () =>
    expect(trustData.claims[0].perspectiveIds).toEqual([]));
  it("requires a perspective for school-specific framing", () => {
    const d = reviewed();
    d.claims.find((c) => c.lessonId === id)!.framing = "school_specific";
    expect(decision(d).blockers.map((b) => b.code)).toContain(
      "missing_perspective",
    );
  });
  it("validates disagreement positions and broken references", () => {
    const d = reviewed();
    const claim = d.claims.find((c) => c.lessonId === id)!;
    claim.disagreementId = "test-disagreement";
    d.disagreements.push({
      id: "test-disagreement",
      topic: "Test only",
      nature: "legal",
      positions: [
        { label: "A", summary: "Test position", sourceIds: ["bukhari-1"] },
        {
          label: "B",
          summary: "Other test position",
          sourceIds: ["missing"],
          perspectiveId: "missing",
        },
      ],
      criticalUnresolved: true,
    });
    expect(
      provenanceBlockers(
        createTrustIndex(d),
        d.contents.find((c) => c.id === id)!,
      ).map((b) => b.code),
    ).toEqual(
      expect.arrayContaining([
        "critical_disagreement",
        "invalid_disagreement_sources",
        "missing_perspective",
      ]),
    );
  });
});
describe("versioned editorial workflow", () => {
  it("material edits invalidate review without deleting old snapshots", () => {
    const d = reviewed();
    const next = reviseContent(
      d,
      id,
      "v2",
      true,
      "Changed test content",
      action,
    );
    expect(next.contents.find((c) => c.id === id)!.editorialStatus).toBe(
      "draft",
    );
    expect(next.snapshots.slice(0, d.snapshots.length)).toEqual(d.snapshots);
    expect(decision(next).blockers.map((b) => b.code)).toContain(
      "review_outdated_by_material_edit",
    );
  });
  it("nonmaterial edits preserve material version but require republishing", () => {
    const next = reviseContent(
      reviewed(),
      id,
      "v1.1",
      false,
      "Typo correction",
      action,
    );
    expect(next.contents.find((c) => c.id === id)!.materialVersion).toBe(
      "stage5-baseline-1",
    );
    expect(canAccessContent(createTrustIndex(next), id)).toBe(false);
  });
  it("cannot skip editorial review stages", () =>
    expect(() =>
      transitionEditorial(copy(), id, "specialist_reviewed", action),
    ).toThrow("skipped"));
  it("cannot mark incomplete provenance grounded", () =>
    expect(() =>
      transitionEditorial(copy(), id, "source_grounded", action),
    ).toThrow("Provenance"));
  it("permits explicit backward transition", () =>
    expect(
      transitionEditorial(reviewed(), id, "draft", action).contents.find(
        (c) => c.id === id,
      )!.editorialStatus,
    ).toBe("draft"));
  it("rejects review references to nonexistent versions", () => {
    const d = reviewed();
    d.reviews[0].contentVersion = "missing";
    expect(validateTrust(d, () => true).errors.join()).toContain(
      "missing_reviewed_version",
    );
  });
  it("rejects publication with missing review reference", () => {
    const d = copy();
    d.publications[0].reviewIds = ["missing"];
    expect(validateTrust(d, () => true).errors.join()).toContain(
      "invalid_publication_review",
    );
  });
  it("lists provenance and stale-review queues", () => {
    const d = reviseContent(reviewed(), id, "v2", true, "change", action);
    expect(editorialQueue(createTrustIndex(d)).staleReviews).toContain(
      "test-specialist",
    );
  });
  it("permits only relevant reviewed knowledge, never personal rulings", () => {
    const d = reviewed(),
      index = createTrustIndex(d);
    expect(
      getPermittedKnowledgeContext({ lessonId: id, conceptId: "niyyah" }, index)
        .allowed,
    ).toBe(true);
    expect(
      getPermittedKnowledgeContext({ lessonId: id, conceptId: "other" }, index)
        .allowed,
    ).toBe(false);
    expect(
      getPermittedKnowledgeContext(
        {
          lessonId: id,
          conceptId: "niyyah",
          questionContext: "personal_ruling",
        },
        index,
      ).allowed,
    ).toBe(false);
  });
});
describe("learning integration", () => {
  it("Today and Learn consume the same release policy", () => {
    const state = stateSchema.parse(emptyState),
      profile = buildProfile({ interests: [] }),
      index = createCurriculumIndex(curriculum, () => false);
    expect(
      getRecommendedPath({ state, profile, index, now: new Date(action.at) })
        .recommendedLearning,
    ).toBeNull();
    expect(
      getJourneySummary("foundations", state, new Date(action.at), index)
        ?.nextLessonId,
    ).toBeUndefined();
  });
  it("retirement does not mutate completion or any learner data", () => {
    const state = stateSchema.parse(emptyState);
    state.completedLessons[id] = action.at;
    const before = JSON.stringify(state);
    const d = retireContent(copy(), id, action);
    expect(canAccessContent(createTrustIndex(d), id)).toBe(false);
    expect(JSON.stringify(state)).toBe(before);
    expect(
      getLibraryModel(
        buildProfile({ interests: [] }),
        state,
        new Date(action.at),
        undefined,
        true,
        createCurriculumIndex(curriculum, (contentId) =>
          canAccessContent(createTrustIndex(d), contentId),
        ),
      ).completed.some((l) => l.id === id && !l.playable),
    ).toBe(true);
  });
  it("all Review activities preserve authored sources and version context", () => {
    for (const entries of reviewCatalog("foundation").values())
      for (const item of entries) {
        expect(item.activity.sourceIds.length).toBeGreaterThan(0);
        expect(item.activity.provenance?.lessonId).toBe(item.lessonId);
        expect(item.activity.provenance?.contentVersion).toBe(
          "stage5-baseline-1",
        );
        expect(item.activity.provenance?.coverage).toBe("pending");
      }
  });
  it("old persisted activity shapes remain valid", () => {
    expect(trustDataSchema.safeParse(trustData).success).toBe(true);
    const s = stateSchema.parse(emptyState);
    expect(s.completedLessons).toEqual({});
  });
});
