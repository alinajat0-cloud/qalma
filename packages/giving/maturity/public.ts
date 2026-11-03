import projection from "./publication-projection.json";
import type { GiveProjection } from "./projection";
import { fresh, safeHttps } from "./common";
import type { GiveHandoffState } from "./presentation";
export {
  giveVisualKeys,
  resolveGiveVisual,
  handoffMessage,
  type GiveHandoffState,
} from "./presentation";

const bundled = projection as GiveProjection;
function current(until: string | null, d: GiveProjection, now: Date) {
  return (
    Number.isFinite(now.getTime()) &&
    now.getTime() >= Date.parse(d.generatedAt) &&
    !!until &&
    now.getTime() <= Date.parse(until)
  );
}
/** Public snapshot may expire offline, but may never promote an unreviewed record. */
export function getGiveProjectModel(id: string, d = bundled, now = new Date()) {
  const entry = d.projects.find((p) => p.model.id === id);
  if (!entry) return null;
  const p = entry.model;
  const eligible = !!p.donation && current(entry.availableUntil, d, now);
  const partnerVerified =
    !!p.partner?.verified && current(entry.partnerVerifiedUntil, d, now);
  return {
    ...p,
    stale: !fresh(p.updatedAt, now, 30),
    partner: p.partner ? { ...p.partner, verified: partnerVerified } : null,
    trust: {
      ...p.trust,
      partnerVerified,
      projectVerified: eligible,
      donationAvailable: eligible,
    },
    donation: eligible ? p.donation : null,
    impact: eligible ? p.impact : [],
    stories: eligible ? p.stories : [],
    availability:
      p.donation && !eligible
        ? "Giving unavailable · current partner and project review required."
        : p.availability,
  };
}
export function getGivePlaceModel(id: string, d = bundled, now = new Date()) {
  const p = d.places.find((p) => p.id === id);
  if (!p) return null;
  const projects = d.projects
    .filter((p) => p.model.place?.id === id)
    .map((p) => getGiveProjectModel(p.model.id, d, now)!);
  return {
    ...p,
    stale: !fresh(p.updatedAt, now, 90),
    activeProjects: projects.filter((p) => p.donation),
    otherProjects: projects.filter((p) => !p.donation),
  };
}
export function getGiveHomeModel(d = bundled, now = new Date()) {
  const places = d.home.places.map((p) => ({
    ...p,
    stale: !fresh(p.updatedAt, now, 90),
  }));
  const activeProjects = d.projects
    .map((p) => getGiveProjectModel(p.model.id, d, now)!)
    .filter((p) => p.donation);
  return {
    ...d.home,
    places,
    featuredContext: places[0] ?? null,
    activeProjects,
    causes: d.home.causes.map((c) => ({
      ...c,
      projectIds: activeProjects
        .filter((p) => p.causes.some((v) => v.id === c.id))
        .map((p) => p.id),
    })),
    updates: activeProjects.flatMap((p) =>
      p.evidence.filter((e) => e.type === "project_update"),
    ),
  };
}
export async function openGiveSource(
  id: string,
  open: (url: string) => Promise<unknown>,
  d = bundled,
) {
  const url = safeHttps(d.sources.find((s) => s.id === id)?.url ?? undefined);
  if (!url) return false;
  try {
    await open(url);
    return true;
  } catch {
    return false;
  }
}
/** Caller still performs the live server check; opening a browser is never a donation receipt. */
export async function openGiveDonation({
  projectId,
  confirmed,
  online,
  open,
  registry = bundled,
  now = new Date(),
}: {
  projectId: string;
  confirmed: boolean;
  online: boolean;
  open: (url: string) => Promise<unknown>;
  registry?: GiveProjection;
  now?: Date;
}): Promise<GiveHandoffState> {
  if (!confirmed) return "cancelled";
  if (!online) return "offline";
  const p = getGiveProjectModel(projectId, registry, now);
  const url = safeHttps(p?.donation?.url);
  if (!url) return "unavailable";
  try {
    await open(url);
    return "opened";
  } catch {
    return "failed";
  }
}
