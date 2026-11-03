/** Build/server only. Device consumers import public.ts, never this module. */
import {
  getGiveHomeModel,
  getGivePlaceModel,
  getGiveProjectModel,
  getGivePartnerModel,
  giveRegistry,
} from "./service";
import { safeHttps } from "./common";
import type { GiveRegistry } from "./schema";

/** After a successful check, freshness can only expire. Find its first invalid
 * millisecond using the existing policy, rather than duplicating review rules. */
function validUntil(now: Date, valid: (at: Date) => boolean) {
  if (!valid(now)) return null;
  let lo = now.getTime(),
    hi = lo + 91 * 86400000;
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / 2);
    if (valid(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(lo).toISOString();
}
export function buildGiveProjection(
  d: GiveRegistry = giveRegistry,
  now = new Date(),
) {
  return {
    version: 1 as const,
    generatedAt: now.toISOString(),
    home: getGiveHomeModel(d, now),
    places: d.places
      .map((p) => getGivePlaceModel(p.id, d, now))
      .filter((p) => p !== null),
    projects: d.projects.map((p) => ({
      model: getGiveProjectModel(p.id, d, now)!,
      availableUntil: validUntil(
        now,
        (at) => !!getGiveProjectModel(p.id, d, at)?.donation,
      ),
      partnerVerifiedUntil: validUntil(
        now,
        (at) => !!getGivePartnerModel(p.partnerId, d, at)?.verified,
      ),
    })),
    sources: d.sources.map((s) => ({ id: s.id, url: safeHttps(s.url) })),
  };
}
export type GiveProjection = ReturnType<typeof buildGiveProjection>;
