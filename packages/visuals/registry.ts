import manifest from "./assets.json";
import mappings from "./mappings.json";
export type AssetRole =
  | "brand"
  | "subject_cover"
  | "journey_cover"
  | "pathway"
  | "streak"
  | "onboarding"
  | "lesson_bespoke"
  | "completion"
  | "badge"
  | "tutor"
  | "give";
export type AssetEntry = {
  key: string;
  role: string;
  file: string;
  original: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  duration: number;
};
export const assetEntries: readonly AssetEntry[] = manifest.entries;
const byKey = new Map(assetEntries.map((a) => [a.key, a]));
/** No cross-role artwork substitution: missing exact artwork resolves to native presentation. */
export function getAsset(
  key: string | null | undefined,
  role: AssetRole,
): AssetEntry | null {
  const a = key ? byKey.get(key) : undefined;
  return a?.role === role ? a : null;
}
export const getSubjectAsset = (id: string) =>
  getAsset(
    (mappings.subjects as Record<string, string | null>)[id],
    "subject_cover",
  );
export const getJourneyAsset = (id: string) =>
  getAsset(
    (mappings.journeys as Record<string, string | null>)[id],
    "journey_cover",
  );
export const getBrandAsset = (key = "qalma-welcome-intro") =>
  getAsset(`brand:${key}`, "brand");
export const getPathwayAsset = (role: string) =>
  getAsset(`pathway:${role}`, "pathway");
export const getOnboardingAsset = (step: number) =>
  getAsset(
    `onboarding:${["onboarding-daily-learning", "onboarding-guided-path", "onboarding-interactive-learning", "onboarding-review-memory", "onboarding-trusted-sources", "onboarding-personal-journey"][step]}`,
    "onboarding",
  );
export const getCompletionAsset = (kind: string) =>
  getAsset(`completion:${kind}`, "completion");
export const getBadgeAsset = (kind: string) =>
  getAsset(`badge:${kind}`, "badge");
export const getTutorAsset = (key: string) => getAsset(`tutor:${key}`, "tutor");
export const getGiveAsset = (key: string) =>
  key === "give-complete" ? null : getAsset(`give:${key}`, "give");
export const getLessonBespokeAsset = (id: string) =>
  getAsset(`lesson_bespoke:${id}`, "lesson_bespoke");
export function streakVisualKey(days: number) {
  if (!Number.isInteger(days) || days <= 0) return null;
  return days >= 100
    ? "streak-major-milestone"
    : days >= 30
      ? "streak-month-milestone"
      : days >= 7
        ? "streak-week-milestone"
        : days >= 5
          ? "streak-established"
          : days >= 2
            ? "streak-building"
            : "streak-start";
}
export const getStreakAsset = (days: number) => {
  const key = streakVisualKey(days);
  return key ? getAsset(`streak:${key}`, "streak") : null;
};
export const requiredCoreKeys = [
  "brand:qalma-welcome-intro",
  "pathway:stage-gateway",
  "pathway:current-lesson-landmark",
  "pathway:completed-lesson-marker",
  "pathway:locked-future-marker",
  "pathway:review-checkpoint",
  "pathway:stage-milestone",
  "pathway:journey-completion-destination",
  ...[
    "daily-learning",
    "guided-path",
    "interactive-learning",
    "review-memory",
    "trusted-sources",
    "personal-journey",
  ].map((k) => `onboarding:onboarding-${k}`),
  ...[
    "lesson-complete",
    "first-lesson-complete",
    "stage-complete",
    "journey-complete",
    "review-complete",
    "major-learning-milestone",
  ].map((k) => `completion:${k}`),
  ...["core", "explaining", "thinking", "source-context"].map(
    (k) => `tutor:tutor-${k}`,
  ),
  ...[
    "overview",
    "story",
    "impact",
    "complete",
    "place-gaza",
    "place-sudan",
    "place-yemen",
    "place-syria",
    "place-somalia",
    "place-pakistan",
    "place-uyghur",
  ].map((k) => `give:give-${k}`),
];
export function validateAssetRegistry(
  entries: readonly AssetEntry[] = assetEntries,
) {
  const errors: string[] = [],
    keys = new Set<string>();
  const roles = new Set([
    "brand",
    "subject_cover",
    "journey_cover",
    "pathway",
    "streak",
    "onboarding",
    "lesson_bespoke",
    "completion",
    "badge",
    "tutor",
    "give",
  ]);
  for (const a of entries) {
    if (keys.has(a.key)) errors.push(`duplicate_key:${a.key}`);
    keys.add(a.key);
    if (!roles.has(a.role) || !a.key.startsWith(a.role + ":"))
      errors.push(`wrong_role:${a.key}`);
    if (!/\.(png|jpg|jpeg|mp4)$/.test(a.file) || a.file.includes(".."))
      errors.push(`unsupported_path:${a.key}`);
    if (!(a.width > 0 && a.height > 0 && a.bytes > 0))
      errors.push(`invalid_dimensions:${a.key}`);
  }
  return { errors, missingCore: requiredCoreKeys.filter((k) => !keys.has(k)) };
}

/** Owner-approved missing-library fallback exceptions; not fabricated asset entries. */
export const nativeFallbacks: Record<string, string> = {
  "pathway:stage-gateway": "native-gateway",
  "give:give-overview": "native-give-context",
  "give:give-place-uyghur": "native-give-context",
  "onboarding:onboarding-interactive-learning": "native-learning-connection",
  "badge:journey-complete-badge": "native-completion-badge",
  "subject_cover:tafsir": "native-subject",
  "subject_cover:hadith-sciences": "native-subject",
};

/** Stable IDs are explicit records; duplicate asset assignments usually indicate a mapping error. */
export function validateContentMappings(
  groups: Record<string, Record<string, string | null>> = mappings,
) {
  const errors: string[] = [];
  for (const [group, mapping] of Object.entries(groups)) {
    const role =
      group === "subjects"
        ? "subject_cover"
        : group === "journeys"
          ? "journey_cover"
          : null;
    const used = new Set<string>();
    for (const [id, key] of Object.entries(mapping)) {
      if (key === null) continue;
      if (!role || !getAsset(key, role))
        errors.push(`invalid_mapping:${group}:${id}`);
      if (used.has(key)) errors.push(`duplicate_mapping:${group}:${id}`);
      used.add(key);
    }
  }
  const allowed = new Set([
    "native-gateway",
    "native-give-context",
    "native-learning-connection",
    "native-completion-badge",
    "native-subject",
  ]);
  for (const [key, fallback] of Object.entries(nativeFallbacks)) {
    if (!allowed.has(fallback)) errors.push(`invalid_fallback:${key}`);
  }
  return errors;
}
