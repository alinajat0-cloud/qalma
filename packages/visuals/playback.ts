/** Decorative media must never leave a permanent blank region. Allows ten
 * seconds for native loading in addition to the authored clip duration. */
export function playbackDeadline(durationSeconds: number) {
  const duration =
    Number.isFinite(durationSeconds) && durationSeconds > 0
      ? durationSeconds
      : 0;
  return Math.min(60000, Math.max(10000, (duration + 10) * 1000));
}
