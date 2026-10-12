/** Counts only; no question, term, topic, URL, identity or religious profile leaves the device. */
export const analyticsEvents = [
  "homepage_viewed",
  "ask_submitted",
  "ask_answer_opened",
  "source_opened",
  "subject_opened",
  "article_opened",
  "article_completed",
  "term_lookup",
  "highlight_created",
  "recall_item_created",
  "recall_answered",
  "recall_reviewed",
  "article_saved",
  "fundraiser_viewed",
  "donate_outbound_clicked",
  "daily_item_viewed",
  "daily_item_saved",
] as const;
export type AnalyticsEvent = (typeof analyticsEvents)[number];
export function track(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem("qalma-demo:analytics-consent") !== "yes") return;
    const raw = JSON.parse(
      sessionStorage.getItem("qalma-event-counts") ?? "{}",
    );
    const counts: Record<string, number> = {};
    for (const name of analyticsEvents)
      if (Number.isSafeInteger(raw[name]) && raw[name] >= 0)
        counts[name] = raw[name];
    counts[event] = (counts[event] ?? 0) + 1;
    sessionStorage.setItem("qalma-event-counts", JSON.stringify(counts));
  } catch {
    /* Analytics must never block the learning flow. */
  }
}
export const privacyDefaults = Object.freeze({
  askHistory: "private",
  recallHistory: "private",
  journal: "private",
  notes: "private",
  dhikr: "private",
  learningHistory: "private",
  analyticsEnabled: false,
  advertisingProfiles: false,
});
