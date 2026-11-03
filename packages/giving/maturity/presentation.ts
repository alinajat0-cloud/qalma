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
export type GiveHandoffState =
  | "idle"
  | "confirmation"
  | "cancelled"
  | "offline"
  | "unavailable"
  | "opened"
  | "failed";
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
