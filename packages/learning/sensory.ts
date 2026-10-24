export type FeedbackEvent =
  | "correct"
  | "complete"
  | "milestone"
  | "unlock"
  | "remembered"
  | "start"
  | "confirm";
export type SensoryPreferences = { sound: boolean; haptics: boolean };
/** Each modality is optional; learning never waits for a device effect. */
export function feedbackPlan(
  event: FeedbackEvent,
  preferences: SensoryPreferences,
  reducedMotion: boolean,
) {
  return {
    sound:
      preferences.sound &&
      ["complete", "milestone", "remembered"].includes(event),
    haptic: preferences.haptics,
    animate: !reducedMotion,
  };
}
export const motionDuration = (
  reduced: boolean,
  kind: "enter" | "progress" | "press",
) => (reduced ? 0 : { enter: 220, progress: 360, press: 100 }[kind]);
