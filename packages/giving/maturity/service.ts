import data from "./data.json";
import { giveRegistrySchema, type GiveRegistry } from "./schema";
import {
  canPublishGiveProject,
  fresh,
  partnerBlockers,
  safeHttps,
  validateGive,
} from "./policy";
export const giveRegistry = giveRegistrySchema.parse(data);
export const giveVisualKeys = [
  "give-overview",
  "give-story",
  "give-impact",
  "give-complete",
  "give-place-gaza",
  "give-place-sudan",
  "give-place-yemen",
  "give-place-syria",
  "give-place-somalia",
  "give-place-pakistan",
  "give-place-uyghur",
] as const;
export const resolveGiveVisual = (key: string) =>
  giveVisualKeys.includes(key as (typeof giveVisualKeys)[number])
    ? key
    : "give-overview";
export function getGivePartnerModel(
  id: string,
  d = giveRegistry,
  now = new Date(),
) {
  const p = d.partners.find((p) => p.id === id);
  if (!p) return null;
  return {
    id: p.id,
    name: p.name,
    website: safeHttps(p.website, p.allowedDomains),
    status: p.status,
    verified: partnerBlockers(p, d, now).length === 0,
    lastCheckedAt: p.approval?.reviewedAt ?? null,
    reviewDueAt: p.approval?.reviewDueAt ?? null,
    registration: p.registration
      ? {
          jurisdiction: p.registration.jurisdiction,
          number: p.registration.number,
        }
      : null,
  };
}
export function getGiveEvidence(id: string, d = giveRegistry) {
  const e = d.evidence.find((e) => e.id === id),
    s = d.sources.find((s) => s.id === e?.sourceId);
  if (!e || !s) return null;
  return {
    id: e.id,
    title: e.title,
    type: e.type,
    checkedAt: e.checkedAt,
    publishedAt: e.publishedAt ?? null,
    supports: e.supports.map(
      (id) =>
        d.projects.find((p) => p.id === id)?.title ??
        d.projects.flatMap((p) => p.impactClaims).find((c) => c.id === id)
          ?.text ??
        d.stories.find((s) => s.id === id)?.title ??
        "Supporting record awaiting review",
    ),
    source: {
      id: s.id,
      title: s.title,
      publisher: s.publisher,
      reportDate: s.reportDate,
      url: safeHttps(s.url),
      role: s.role,
    },
  };
}
export function getGiveProjectModel(
  id: string,
  d = giveRegistry,
  now = new Date(),
) {
  const p = d.projects.find((p) => p.id === id);
  if (!p) return null;
  const eligibility = canPublishGiveProject(d, id, now),
    partner = getGivePartnerModel(p.partnerId, d, now),
    place = d.places.find((x) => x.id === p.placeId);
  return {
    id: p.id,
    title: p.title,
    summary: p.summary,
    place: place ? { id: place.id, name: place.name } : null,
    causes: d.causes
      .filter((c) => p.causeIds.includes(c.id))
      .map((c) => ({ id: c.id, title: c.title })),
    partner,
    status: p.status,
    updatedAt: p.updatedAt,
    stale: !fresh(p.updatedAt, now, 30),
    evidence: p.evidenceIds
      .map((id) => getGiveEvidence(id, d))
      .filter((x) => x !== null),
    impact: eligibility.eligible
      ? p.impactClaims.map((c) => ({
          text: c.text,
          attribution: c.attribution,
          asOf: c.asOf,
          scope: c.scope,
          sourceId: c.sourceId,
        }))
      : [],
    stories: eligibility.eligible
      ? d.stories
          .filter((s) => s.projectId === id)
          .map((s) => ({
            id: s.id,
            title: s.title,
            summary: s.summary,
            sourceId: s.sourceId,
          }))
      : [],
    trust: {
      partnerVerified: partner?.verified ?? false,
      projectVerified: eligibility.eligible,
      lastCheckedAt: p.approval?.reviewedAt ?? null,
      reviewDueAt: p.approval?.reviewDueAt ?? null,
      evidenceCount: p.evidenceIds.length,
      donationAvailable: eligibility.eligible,
    },
    donation: eligibility.eligible
      ? {
          url: safeHttps(
            p.donationUrl,
            d.partners.find((x) => x.id === p.partnerId)?.allowedDomains,
          )!,
          partner: partner!.name,
          notice:
            "You are leaving Qalma. The partner handles your donation; Qalma does not process your payment.",
        }
      : null,
    availability: eligibility.eligible
      ? "Project information reviewed against listed sources"
      : p.status === "completed"
        ? "Partner-reported project completion does not mean the wider need is resolved."
        : p.status === "closed"
          ? "Archived project · giving is closed."
          : "Giving unavailable · current partner and project review required.",
    visualKey: "give-story",
  };
}
export function getGivePlaceModel(
  id: string,
  d = giveRegistry,
  now = new Date(),
) {
  const p = d.places.find((p) => p.id === id && p.status !== "inactive");
  if (!p) return null;
  const projects = d.projects
    .filter((x) => x.placeId === id)
    .map((x) => getGiveProjectModel(x.id, d, now)!);
  return {
    id: p.id,
    name: p.name,
    summary: p.summary,
    humanitarianContext: p.humanitarianContext,
    status: p.status,
    updatedAt: p.updatedAt,
    stale: !fresh(p.updatedAt, now, 90),
    causes: d.causes
      .filter((c) => p.causeIds.includes(c.id))
      .map((c) => ({ id: c.id, title: c.title, description: c.description })),
    activeProjects: projects.filter((p) => p.donation),
    otherProjects: projects.filter((p) => !p.donation),
    sources: d.sources
      .filter((s) => p.sourceIds.includes(s.id))
      .map((s) => ({
        id: s.id,
        title: s.title,
        publisher: s.publisher,
        url: safeHttps(s.url),
        reportDate: s.reportDate,
        checkedAt: s.checkedAt,
        role: s.role,
      })),
    visualKey: resolveGiveVisual(p.imageKey),
  };
}
export function getGiveHomeModel(d = giveRegistry, now = new Date()) {
  const places = d.places
    .filter((p) => p.status !== "inactive")
    .map((p) => ({
      id: p.id,
      name: p.name,
      summary: p.summary,
      updatedAt: p.updatedAt,
      stale: !fresh(p.updatedAt, now, 90),
      visualKey: resolveGiveVisual(p.imageKey),
    }));
  const activeProjects = d.projects
    .map((p) => getGiveProjectModel(p.id, d, now)!)
    .filter((p) => p.donation);
  return {
    mode: d.mode,
    places,
    featuredContext: places[0] ?? null,
    causes: d.causes.map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      placeIds: c.placeIds,
      projectIds: activeProjects
        .filter((p) => p.causes.some((x) => x.id === c.id))
        .map((p) => p.id),
    })),
    activeProjects,
    updates: activeProjects.flatMap((p) =>
      p.evidence.filter((e) => e.type === "project_update"),
    ),
    freshness: "Bundled context · not live reporting",
    visualKey: "give-overview",
  };
}
export function giveEditorialQueue(raw: unknown, now = new Date()) {
  const parsed = giveRegistrySchema.safeParse(raw);
  if (!parsed.success)
    return { errors: ["malformed_metadata"], projects: [], partners: [] };
  const d = parsed.data;
  return {
    ...validateGive(d, now),
    partners: d.partners.map((p) => ({
      id: p.id,
      blockers: partnerBlockers(p, d, now),
      nearingExpiry:
        !!p.approval &&
        Date.parse(p.approval.reviewDueAt) - now.getTime() < 7 * 86400000,
    })),
  };
}
export type GiveHandoffState =
  | "idle"
  | "confirmation"
  | "cancelled"
  | "offline"
  | "unavailable"
  | "opened"
  | "failed";
/** Re-resolve eligibility at the final press, never trust a stale rendered URL. */
export async function openGiveDonation({
  projectId,
  confirmed,
  online,
  open,
  registry = giveRegistry,
  now = new Date(),
}: {
  projectId: string;
  confirmed: boolean;
  online: boolean;
  open: (url: string) => Promise<unknown>;
  registry?: GiveRegistry;
  now?: Date;
}): Promise<GiveHandoffState> {
  if (!confirmed) return "cancelled";
  if (!online) return "offline";
  const p = getGiveProjectModel(projectId, registry, now);
  if (!p?.donation) return "unavailable";
  try {
    await open(p.donation.url);
    return "opened";
  } catch {
    return "failed";
  }
}
export const handoffMessage: Record<GiveHandoffState, string> = {
  idle: "",
  confirmation: "You are leaving Qalma",
  cancelled: "",
  offline:
    "Connection required to open the partner page. You can still read this context.",
  unavailable: "Giving is unavailable until current checks are complete.",
  opened:
    "Donation page opened. Qalma cannot confirm whether a donation was made.",
  failed: "The partner page could not open. Your learning is unaffected.",
};
export async function openGiveSource(
  sourceId: string,
  open: (url: string) => Promise<unknown>,
  d = giveRegistry,
) {
  const url = safeHttps(d.sources.find((s) => s.id === sourceId)?.url);
  if (!url) return false;
  try {
    await open(url);
    return true;
  } catch {
    return false;
  }
}
