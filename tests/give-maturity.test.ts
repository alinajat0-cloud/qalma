import { describe, it, expect, vi } from "vitest";
import {
  giveRegistry,
  getGiveHomeModel,
  getGivePlaceModel,
  getGiveProjectModel,
  getGivePartnerModel,
  giveEditorialQueue,
  giveVisualKeys,
  resolveGiveVisual,
  openGiveDonation,
  openGiveSource,
  handoffMessage,
} from "../packages/giving/maturity/service";
import {
  canPublishGiveProject,
  validateGive,
  safeHttps,
} from "../packages/giving/maturity/policy";
import { checkGiveHandoff } from "../packages/giving/maturity/remote";
import { type GiveRegistry } from "../packages/giving/maturity/schema";
import { buildGiveProjection } from "../packages/giving/maturity/projection";
import * as publicGive from "../packages/giving/maturity/public";
import { GET } from "../src/app/api/v2/give/route";
const now = new Date("2026-10-30T12:00:00Z"),
  today = "2026-10-30",
  due = "2026-11-05",
  projectId = "sudan-islamic-relief";
/** Synthetic review receipts for policy testing only; never bundled into product data. */
function fixture() {
  const d: GiveRegistry = structuredClone(giveRegistry),
    p = d.projects[0],
    partner = d.partners[0];
  d.places.find((x) => x.id === p.placeId)!.status = "active";
  partner.status = "verified";
  partner.registration = {
    jurisdiction: "Test registry",
    number: "TEST-ONLY",
    sourceId: "test-registration",
  };
  partner.approval = {
    reviewId: "test-partner-review",
    revision: 1,
    reviewedAt: today,
    reviewDueAt: due,
    checks: [
      "identity",
      "ownership",
      "contact",
      "recent_activity",
      "registration",
    ],
  };
  d.sources.push({
    id: "test-registration",
    title: "Synthetic registration",
    publisher: "Test registry",
    url: "https://register.example.org/record",
    reportDate: today,
    checkedAt: today,
    role: "partner_registration",
    supports: [partner.id],
  });
  p.status = "active";
  p.verificationStatus = "verified";
  p.linkStatus = "active";
  p.linkCheckedAt = today;
  p.linkReviewDueAt = due;
  p.approval = {
    reviewId: "test-project-review",
    revision: 1,
    reviewedAt: today,
    reviewDueAt: due,
    checks: ["project_exists", "geography", "evidence", "ownership", "dignity"],
    approvedUrl: p.donationUrl,
  };
  return d;
}
describe("Stage 9 device publication boundary", () => {
  it("projects current data without changing any public surface", () => {
    const d = buildGiveProjection(giveRegistry, now);
    expect(publicGive.getGiveHomeModel(d, now)).toEqual(
      getGiveHomeModel(giveRegistry, now),
    );
    for (const p of giveRegistry.places)
      expect(publicGive.getGivePlaceModel(p.id, d, now)).toEqual(
        getGivePlaceModel(p.id, giveRegistry, now),
      );
    for (const p of giveRegistry.projects)
      expect(publicGive.getGiveProjectModel(p.id, d, now)).toEqual(
        getGiveProjectModel(p.id, giveRegistry, now),
      );
  });
  it("excludes review IDs and checklists even when synthetic approvals exist", () => {
    const text = JSON.stringify(buildGiveProjection(fixture(), now));
    for (const forbidden of [
      '"reviewId"',
      '"checks"',
      '"approval"',
      '"consentEvidenceId"',
      '"imageEvidenceId"',
      "test-partner-review",
      "test-project-review",
    ])
      expect(text).not.toContain(forbidden);
  });
  it("expires precisely when the existing policy expires and never promotes records", () => {
    const registry = fixture(),
      d = buildGiveProjection(registry, now);
    for (const at of [
      now,
      new Date("2026-11-05T23:59:59Z"),
      new Date("2026-11-05T23:59:59.001Z"),
      new Date("2026-12-01"),
    ]) {
      expect(publicGive.getGiveProjectModel(projectId, d, at)).toEqual(
        getGiveProjectModel(projectId, registry, at),
      );
      expect(publicGive.getGiveHomeModel(d, at)).toEqual(
        getGiveHomeModel(registry, at),
      );
    }
    expect(
      publicGive.getGiveProjectModel(projectId, d, new Date("invalid"))
        ?.donation,
    ).toBeNull();
    expect(
      publicGive.getGiveProjectModel(projectId, d, new Date("2026-10-29"))
        ?.donation,
    ).toBeNull();
    expect(
      publicGive.getGiveProjectModel(
        projectId,
        buildGiveProjection(giveRegistry, now),
        now,
      )?.donation,
    ).toBeNull();
    expect(publicGive.getGiveProjectModel("missing", d, now)).toBeNull();
    expect(publicGive.getGivePlaceModel("missing", d, now)).toBeNull();
  });
  it("keeps browser failure/cancellation/offline separate from donation completion", async () => {
    const registry = buildGiveProjection(fixture(), now),
      open = vi.fn().mockResolvedValue(undefined);
    const args = {
      projectId,
      registry,
      now,
      open,
      confirmed: true,
      online: true,
    };
    expect(
      await publicGive.openGiveDonation({ ...args, confirmed: false }),
    ).toBe("cancelled");
    expect(await publicGive.openGiveDonation({ ...args, online: false })).toBe(
      "offline",
    );
    expect(open).not.toHaveBeenCalled();
    expect(await publicGive.openGiveDonation(args)).toBe("opened");
    open.mockRejectedValueOnce(new Error("browser unavailable"));
    expect(await publicGive.openGiveDonation(args)).toBe("failed");
    expect(
      await publicGive.openGiveDonation({
        ...args,
        now: new Date("2027-01-01"),
      }),
    ).toBe("unavailable");
  });
});
describe("Give place and public models", () => {
  it("ships seven context-only places, two pending records and no active donation", () => {
    const h = getGiveHomeModel(giveRegistry, now);
    expect(h.places.map((p) => p.id)).toEqual([
      "gaza",
      "sudan",
      "yemen",
      "syria",
      "somalia",
      "pakistan",
      "uyghur",
    ]);
    expect(h.activeProjects).toEqual([]);
    expect(giveRegistry.projects).toHaveLength(2);
    expect(validateGive(giveRegistry, now).errors).toEqual([]);
    expect(h.updates).toEqual([]);
  });
  it("keeps Uyghur context without an invented project", () => {
    const p = getGivePlaceModel("uyghur", giveRegistry, now)!;
    expect(p.status).toBe("context_only");
    expect([...p.activeProjects, ...p.otherProjects]).toEqual([]);
  });
  it("shows a synthetic active project only after every review passes", () => {
    expect(canPublishGiveProject(fixture(), projectId, now)).toEqual({
      eligible: true,
      blockers: [],
    });
    expect(
      getGivePlaceModel("sudan", fixture(), now)!.activeProjects,
    ).toHaveLength(1);
  });
  it("handles unknown IDs", () => {
    expect(getGivePlaceModel("missing")).toBeNull();
    expect(getGiveProjectModel("missing")).toBeNull();
    expect(getGivePartnerModel("missing")).toBeNull();
    expect(canPublishGiveProject(fixture(), "missing", now).eligible).toBe(
      false,
    );
  });
  it("labels stale context and blocks active projects", () => {
    const d = fixture();
    d.places.find((p) => p.id === "sudan")!.updatedAt = "2025-01-01";
    expect(getGivePlaceModel("sudan", d, now)!.stale).toBe(true);
    expect(canPublishGiveProject(d, projectId, now).blockers).toContain(
      "missing_place_context",
    );
  });
  it("reserves all eleven visual hooks with a safe fallback", () => {
    expect(giveVisualKeys).toHaveLength(11);
    for (const p of giveRegistry.places)
      expect(resolveGiveVisual(p.imageKey)).toBe(`give-place-${p.id}`);
    expect(resolveGiveVisual("unsafe")).toBe("give-overview");
  });
  it("projects no internal approval receipts or private review notes", () => {
    const json = JSON.stringify(getGiveProjectModel(projectId, fixture(), now));
    for (const forbidden of [
      "reviewId",
      "checks",
      "approval",
      "TEST-ONLY-notes",
      "donationAmount",
      "wealth",
    ])
      expect(json).not.toContain(forbidden);
  });
  it("reports editorial blockers without activating any record", () => {
    const before = JSON.stringify(giveRegistry);
    expect(
      giveEditorialQueue(giveRegistry, now).projects.every((p) => !p.eligible),
    ).toBe(true);
    expect(JSON.stringify(giveRegistry)).toBe(before);
  });
});
const failures: [string, (d: GiveRegistry) => void, string][] = [
  [
    "pending partner",
    (d) => {
      d.partners[0].status = "pending";
    },
    "partner_not_verified",
  ],
  [
    "rejected partner",
    (d) => {
      d.partners[0].status = "rejected";
    },
    "partner_not_verified",
  ],
  [
    "suspended partner",
    (d) => {
      d.partners[0].status = "suspended";
    },
    "partner_not_verified",
  ],
  [
    "expired partner",
    (d) => {
      d.partners[0].approval!.reviewDueAt = "2026-10-01";
    },
    "partner_review_required",
  ],
  [
    "no human receipt",
    (d) => {
      delete d.partners[0].approval;
    },
    "partner_review_required",
  ],
  [
    "missing registration",
    (d) => {
      delete d.partners[0].registration;
    },
    "registration_missing",
  ],
  [
    "invalid official domain",
    (d) => {
      d.partners[0].website = "https://impostor.example.org/";
    },
    "partner_domain_invalid",
  ],
  [
    "unknown partner",
    (d) => {
      d.projects[0].partnerId = "missing";
    },
    "unknown_partner",
  ],
  [
    "missing evidence",
    (d) => {
      d.projects[0].evidenceIds = [];
    },
    "project_evidence_missing",
  ],
  [
    "wrong evidence project",
    (d) => {
      d.evidence[0].projectId = "other";
    },
    "project_evidence_missing",
  ],
  [
    "stale evidence",
    (d) => {
      d.evidence[0].checkedAt = "2025-01-01";
    },
    "project_evidence_missing",
  ],
  [
    "stale project",
    (d) => {
      d.projects[0].updatedAt = "2025-01-01";
    },
    "project_update_stale",
  ],
  [
    "future update",
    (d) => {
      d.projects[0].updatedAt = "2027-01-01";
    },
    "project_update_stale",
  ],
  [
    "paused project",
    (d) => {
      d.projects[0].status = "paused";
    },
    "project_not_active",
  ],
  [
    "completed project",
    (d) => {
      d.projects[0].status = "completed";
    },
    "project_not_active",
  ],
  [
    "closed project",
    (d) => {
      d.projects[0].status = "closed";
    },
    "project_not_active",
  ],
  [
    "expired project",
    (d) => {
      d.projects[0].verificationStatus = "expired";
    },
    "project_not_verified",
  ],
  [
    "changed revision",
    (d) => {
      d.projects[0].revision++;
    },
    "project_review_required",
  ],
  [
    "changed URL",
    (d) => {
      d.projects[0].donationUrl += "changed";
    },
    "donation_domain_invalid",
  ],
  [
    "missing URL",
    (d) => {
      delete d.projects[0].donationUrl;
    },
    "donation_domain_invalid",
  ],
  [
    "expired link",
    (d) => {
      d.projects[0].linkStatus = "expired";
    },
    "donation_link_unavailable",
  ],
  [
    "old link check",
    (d) => {
      d.projects[0].linkCheckedAt = "2026-09-01";
    },
    "donation_link_unavailable",
  ],
  [
    "context-only place",
    (d) => {
      d.places.find((p) => p.id === "sudan")!.status = "context_only";
    },
    "missing_place_context",
  ],
  [
    "unknown cause",
    (d) => {
      d.projects[0].causeIds = ["unknown"];
    },
    "invalid_cause_relationship",
  ],
  [
    "duplicate project",
    (d) => {
      d.projects.push(d.projects[0]);
    },
    "duplicate_id",
  ],
  [
    "duplicate place",
    (d) => {
      d.places.push(d.places[0]);
    },
    "duplicate_id",
  ],
  [
    "zakat without framework",
    (d) => {
      d.projects[0].zakatStatus = "verified";
    },
    "zakat_framework_not_available",
  ],
];
describe("Give eligibility fails closed", () => {
  it.each(failures)("%s", (_, change, reason) => {
    const d = fixture();
    change(d);
    expect(canPublishGiveProject(d, projectId, now).blockers).toContain(reason);
    expect(getGiveProjectModel(projectId, d, now)!.donation).toBeNull();
  });
  it("rejects malformed metadata", () => {
    expect(
      canPublishGiveProject(
        { ...fixture(), privateNotes: "not allowed" },
        projectId,
        now,
      ).blockers,
    ).toContain("malformed_metadata");
  });
  it("rejects orphan stories", () => {
    const d = fixture();
    d.stories.push({
      id: "test-story",
      projectId: "missing",
      title: "Test",
      summary: "Test",
      sourceId: d.sources[0].id,
      identifiable: false,
      consentStatus: "not_applicable",
      imageRightsStatus: "none",
    });
    expect(validateGive(d, now).errors).toContain("orphan_story");
  });
});
describe("Give URL boundaries", () => {
  it.each([
    "http://www.islamic-relief.org.uk/a",
    "garbage",
    "https://evil.example.org/a",
    "https://www.islamic-relief.org.uk.evil.org/a",
    "https://user:pass@www.islamic-relief.org.uk/a",
    "https://www.islamic-relief.org.uk:444/a",
    "https://www.islamic-relief.org.uk/a?redirect=bad",
    "https://www.islamic-relief.org.uk/%2f",
    " https://www.islamic-relief.org.uk/a",
    "https://127.0.0.1/a",
  ])("rejects %s", (url) => {
    expect(safeHttps(url, giveRegistry.partners[0].allowedDomains)).toBeNull();
    const d = fixture();
    d.projects[0].donationUrl = url;
    expect(canPublishGiveProject(d, projectId, now).eligible).toBe(false);
  });
});
describe("Give impact and dignity", () => {
  function withClaim() {
    const d = fixture();
    d.projects[0].impactClaims = [
      {
        id: "test-claim",
        text: "Synthetic partner reports 12 parcels.",
        sourceId: d.evidence[0].sourceId,
        attribution: "Synthetic partner report",
        asOf: today,
        scope: "Test project only",
      },
    ];
    d.evidence[0].supports.push("test-claim");
    d.sources
      .find((s) => s.id === d.evidence[0].sourceId)!
      .supports.push("test-claim");
    return d;
  }
  it("shows an attributed claim with date and scope", () => {
    const p = getGiveProjectModel(projectId, withClaim(), now)!;
    expect(p.impact[0].scope).toBe("Test project only");
    expect(p.donation).not.toBeNull();
  });
  it("rejects a vague evidence attachment", () => {
    const d = withClaim();
    d.evidence[0].supports = [projectId];
    expect(canPublishGiveProject(d, projectId, now).blockers).toContain(
      "impact_claim_unsupported",
    );
    expect(getGiveProjectModel(projectId, d, now)!.impact).toEqual([]);
  });
  it("rejects stale impact", () => {
    const d = withClaim();
    d.projects[0].impactClaims[0].asOf = "2025-01-01";
    expect(canPublishGiveProject(d, projectId, now).blockers).toContain(
      "impact_claim_unsupported",
    );
  });
  it("requires documented consent and image rights", () => {
    const d = fixture();
    d.stories.push({
      id: "test-story",
      projectId,
      title: "Synthetic",
      summary: "No real beneficiary",
      sourceId: d.sources[0].id,
      identifiable: true,
      consentStatus: "not_applicable",
      imageRightsStatus: "none",
      imageKey: "test",
    });
    const b = canPublishGiveProject(d, projectId, now).blockers;
    expect(b).toContain("story_consent_missing");
    expect(b).toContain("story_rights_missing");
    expect(getGiveProjectModel(projectId, d, now)!.stories).toEqual([]);
  });
});
describe("Give external handoff", () => {
  it.each([
    [false, true, "cancelled"],
    [true, false, "offline"],
  ] as const)(
    "confirmation=%s online=%s",
    async (confirmed, online, result) => {
      const open = vi.fn();
      expect(
        await openGiveDonation({
          projectId,
          confirmed,
          online,
          open,
          registry: fixture(),
          now,
        }),
      ).toBe(result);
      expect(open).not.toHaveBeenCalled();
    },
  );
  it("opens the reviewed partner URL without asserting payment", async () => {
    const open = vi.fn().mockResolvedValue(undefined),
      d = fixture(),
      before = JSON.stringify(d);
    expect(
      await openGiveDonation({
        projectId,
        confirmed: true,
        online: true,
        open,
        registry: d,
        now,
      }),
    ).toBe("opened");
    expect(open).toHaveBeenCalledWith(d.projects[0].donationUrl);
    expect(handoffMessage.opened).toContain("cannot confirm");
    expect(JSON.stringify(d)).toBe(before);
  });
  it("handles a missing browser", async () => {
    expect(
      await openGiveDonation({
        projectId,
        confirmed: true,
        online: true,
        open: async () => {
          throw new Error();
        },
        registry: fixture(),
        now,
      }),
    ).toBe("failed");
  });
  it("rechecks suspension at final press", async () => {
    const d = fixture();
    d.partners[0].status = "suspended";
    const open = vi.fn();
    expect(
      await openGiveDonation({
        projectId,
        confirmed: true,
        online: true,
        open,
        registry: d,
        now,
      }),
    ).toBe("unavailable");
    expect(open).not.toHaveBeenCalled();
  });
  it("requires fresh server agreement", async () => {
    const url = fixture().projects[0].donationUrl!;
    const transport = vi.fn().mockResolvedValue(
      Response.json({
        version: 2,
        model: { id: projectId, donation: { url } },
      }),
    );
    expect(
      await checkGiveHandoff(
        "https://qalma.example.org",
        projectId,
        url,
        transport,
      ),
    ).toBe("available");
    expect(transport.mock.calls[0][1].credentials).toBe("omit");
  });
  it("respects server suspension", async () => {
    expect(
      await checkGiveHandoff(
        "https://qalma.example.org",
        projectId,
        fixture().projects[0].donationUrl!,
        vi.fn().mockResolvedValue(
          Response.json({
            version: 2,
            model: { id: projectId, donation: null },
          }),
        ),
      ),
    ).toBe("unavailable");
  });
  it("handles offline and missing API configuration", async () => {
    expect(
      await checkGiveHandoff(undefined, projectId, "https://example.org/"),
    ).toBe("unavailable");
    expect(
      await checkGiveHandoff(
        "https://qalma.example.org",
        projectId,
        "https://example.org/",
        vi.fn().mockRejectedValue(new Error()),
      ),
    ).toBe("offline");
  });
  it("handles source-open errors and unknown sources", async () => {
    expect(await openGiveSource("missing", vi.fn())).toBe(false);
    expect(
      await openGiveSource(
        "gaza-context",
        vi.fn().mockRejectedValue(new Error()),
      ),
    ).toBe(false);
  });
});
describe("Give public API", () => {
  it("serves only a public staged projection with no donation activation", async () => {
    const response = GET(new Request("https://qalma.example.org/api/v2/give")),
      body = await response.json();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body.version).toBe(2);
    expect(body.model.activeProjects).toEqual([]);
    expect(JSON.stringify(body)).not.toContain("reviewId");
  });
  it("returns context and project details, and 404 for unknown IDs", async () => {
    expect(
      GET(new Request("https://qalma.example.org/api/v2/give?place=uyghur"))
        .status,
    ).toBe(200);
    const b = await GET(
      new Request(`https://qalma.example.org/api/v2/give?project=${projectId}`),
    ).json();
    expect(b.model.donation).toBeNull();
    expect(
      GET(new Request("https://qalma.example.org/api/v2/give?project=unknown"))
        .status,
    ).toBe(404);
  });
});
