import {
  giveRegistrySchema,
  type GiveRegistry,
  type GivePartner,
} from "./schema";
export function safeHttps(value: string | undefined, domains?: string[]) {
  try {
    const u = new URL(value ?? "");
    if (
      u.protocol !== "https:" ||
      value !== value?.trim() ||
      u.username ||
      u.password ||
      u.port ||
      u.search ||
      u.hash ||
      /[%\\]/.test(value ?? "") ||
      !u.hostname.includes(".") ||
      u.hostname === "localhost" ||
      /^\d/.test(u.hostname)
    )
      return null;
    if (domains && !domains.includes(u.hostname)) return null;
    return u.href;
  } catch {
    return null;
  }
}
export function fresh(date: string | undefined, now: Date, maxDays: number) {
  const t = Date.parse((date ?? "") + "T00:00:00Z");
  return (
    Number.isFinite(now.getTime()) &&
    Number.isFinite(t) &&
    t <= now.getTime() &&
    now.getTime() - t <= maxDays * 86400000
  );
}
const due = (value: string | undefined, now: Date) =>
  !!value && Date.parse(value + "T23:59:59Z") >= now.getTime();
function approved(
  record: { revision: number; approval?: GivePartner["approval"] },
  checks: string[],
  now: Date,
) {
  const a = record.approval;
  return (
    !!a &&
    a.revision === record.revision &&
    fresh(a.reviewedAt, now, 90) &&
    due(a.reviewDueAt, now) &&
    checks.every((c) => a.checks.includes(c as (typeof a.checks)[number]))
  );
}
export function partnerBlockers(
  p: GivePartner | undefined,
  d: GiveRegistry,
  now: Date,
) {
  const b: string[] = [];
  if (!p) return ["unknown_partner"];
  if (p.status !== "verified") b.push("partner_not_verified");
  if (
    !approved(
      p,
      [
        "identity",
        "ownership",
        "contact",
        "recent_activity",
        ...(p.registrationRequired ? ["registration"] : []),
      ],
      now,
    )
  )
    b.push("partner_review_required");
  if (
    !safeHttps(p.website, p.allowedDomains) ||
    p.allowedDomains.some(
      (h) => !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) || h.includes(".."),
    )
  )
    b.push("partner_domain_invalid");
  if (
    p.registrationRequired &&
    (!p.registration ||
      !d.sources.some(
        (s) =>
          s.id === p.registration?.sourceId &&
          s.role === "partner_registration" &&
          safeHttps(s.url) &&
          fresh(s.checkedAt, now, 90),
      ))
  )
    b.push("registration_missing");
  return b;
}
export function canPublishGiveProject(
  raw: unknown,
  projectId: string,
  now = new Date(),
) {
  const parsed = giveRegistrySchema.safeParse(raw);
  if (!parsed.success)
    return { eligible: false, blockers: ["malformed_metadata"] };
  const d = parsed.data,
    b: string[] = [];
  for (const list of [
    d.places,
    d.causes,
    d.partners,
    d.projects,
    d.sources,
    d.evidence,
    d.stories,
  ])
    if (new Set(list.map((x) => x.id)).size !== list.length)
      b.push("duplicate_id");
  const p = d.projects.find((x) => x.id === projectId);
  if (!p) return { eligible: false, blockers: [...b, "unknown_project"] };
  const partner = d.partners.find((x) => x.id === p.partnerId),
    place = d.places.find((x) => x.id === p.placeId);
  b.push(...partnerBlockers(partner, d, now));
  if (p.status !== "active") b.push("project_not_active");
  if (p.verificationStatus !== "verified") b.push("project_not_verified");
  if (
    !approved(
      p,
      ["project_exists", "geography", "evidence", "ownership", "dignity"],
      now,
    )
  )
    b.push("project_review_required");
  if (!fresh(p.updatedAt, now, 30)) b.push("project_update_stale");
  if (
    !place ||
    place.status !== "active" ||
    !place.sourceIds.length ||
    !fresh(place.updatedAt, now, 90) ||
    place.sourceIds.some(
      (id) =>
        !d.sources.some(
          (s) =>
            s.id === id &&
            s.role === "humanitarian_context" &&
            s.supports.includes(place.id) &&
            safeHttps(s.url) &&
            fresh(s.checkedAt, now, 90),
        ),
    )
  )
    b.push("missing_place_context");
  if (
    p.causeIds.some(
      (id) =>
        !d.causes.some((c) => c.id === id && c.placeIds.includes(p.placeId)) ||
        !place?.causeIds.includes(id),
    )
  )
    b.push("invalid_cause_relationship");
  const url = safeHttps(p.donationUrl, partner?.allowedDomains ?? []);
  if (!url || p.approval?.approvedUrl !== url)
    b.push("donation_domain_invalid");
  if (
    p.linkStatus !== "active" ||
    !fresh(p.linkCheckedAt, now, 14) ||
    !due(p.linkReviewDueAt, now)
  )
    b.push("donation_link_unavailable");
  const evidence = p.evidenceIds.map((id) =>
    d.evidence.find((e) => e.id === id),
  );
  const validEvidence = (e: (typeof d.evidence)[number] | undefined) =>
    !!e &&
    e.projectId === p.id &&
    fresh(e.checkedAt, now, 30) &&
    (!e.publishedAt || fresh(e.publishedAt, now, 3650)) &&
    d.sources.some(
      (s) =>
        s.id === e.sourceId && safeHttps(s.url) && fresh(s.checkedAt, now, 30),
    );
  if (
    !evidence.length ||
    evidence.some((e) => !validEvidence(e)) ||
    !evidence.some((e) => e?.supports.includes(p.id))
  )
    b.push("project_evidence_missing");
  for (const c of p.impactClaims)
    if (
      !fresh(c.asOf, now, 30) ||
      !evidence.some(
        (e) =>
          validEvidence(e) &&
          e?.sourceId === c.sourceId &&
          e?.supports.includes(c.id) &&
          d.sources.some(
            (s) => s.id === c.sourceId && s.supports.includes(c.id),
          ),
      )
    )
      b.push("impact_claim_unsupported");
  if (
    p.zakatStatus !== "not_claimed" &&
    (!p.zakatEvidenceId ||
      !evidence.some(
        (e) =>
          e?.id === p.zakatEvidenceId &&
          validEvidence(e) &&
          e?.supports.includes("zakat-status"),
      ))
  )
    b.push("zakat_claim_unsupported");
  if (p.zakatStatus === "verified") b.push("zakat_framework_not_available");
  for (const s of d.stories.filter((s) => s.projectId === p.id)) {
    if (!d.sources.some((src) => src.id === s.sourceId && safeHttps(src.url)))
      b.push("story_source_missing");
    if (
      s.identifiable &&
      (s.consentStatus === "not_applicable" ||
        !evidence.some(
          (e) =>
            e?.id === s.consentEvidenceId &&
            validEvidence(e) &&
            e?.supports.includes(s.id),
        ))
    )
      b.push("story_consent_missing");
    if (
      s.imageKey &&
      (s.imageRightsStatus === "none" ||
        !evidence.some(
          (e) =>
            e?.id === s.imageEvidenceId &&
            validEvidence(e) &&
            e?.supports.includes(s.id),
        ))
    )
      b.push("story_rights_missing");
  }
  return { eligible: b.length === 0, blockers: [...new Set(b)] };
}
export function validateGive(raw: unknown, now = new Date()) {
  const p = giveRegistrySchema.safeParse(raw);
  if (!p.success) return { errors: ["malformed_metadata"], projects: [] };
  const d = p.data,
    errors: string[] = [];
  for (const list of [
    d.places,
    d.causes,
    d.projects,
    d.partners,
    d.evidence,
    d.sources,
    d.stories,
  ])
    if (new Set(list.map((x) => x.id)).size !== list.length)
      errors.push("duplicate_id");
  for (const s of d.stories)
    if (!d.projects.some((p) => p.id === s.projectId))
      errors.push("orphan_story");
  for (const e of d.evidence)
    if (
      !d.projects.some((p) => p.id === e.projectId) ||
      !d.sources.some((s) => s.id === e.sourceId)
    )
      errors.push("orphan_evidence");
  for (const p of d.places)
    if (
      p.sourceIds.some((id) => !d.sources.some((s) => s.id === id)) ||
      p.causeIds.some(
        (id) => !d.causes.some((c) => c.id === id && c.placeIds.includes(p.id)),
      )
    )
      errors.push("invalid_place_relationship");
  for (const c of d.causes)
    if (
      c.placeIds.some(
        (id) => !d.places.some((p) => p.id === id && p.causeIds.includes(c.id)),
      )
    )
      errors.push("invalid_cause_relationship");
  return {
    errors: [...new Set(errors)],
    projects: d.projects.map((p) => ({
      id: p.id,
      ...canPublishGiveProject(d, p.id, now),
    })),
  };
}
