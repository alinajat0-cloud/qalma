import { briefs } from "../content/corpus";
import { parseRecall } from "../recall/engine";
export function learningProgress(state: Record<string, string>) {
  const questions = parseRecall(state["recall:v1"] ?? "");
  const completed = briefs.filter(
    (b) =>
      (state[`completed:${b.id}`]
        ? state[`completed:${b.id}`] === "done"
        : state[`lesson:${b.topic}`] === "done") &&
      b.type !== "From the Wider Discussion",
  );
  const started = briefs.filter((b) => state[`reading:${b.id}`] === "opened");
  const active = started
    .filter((b) => !completed.includes(b))
    .sort((a, b) =>
      (state[`reading-last:${b.id}`] ?? "").localeCompare(
        state[`reading-last:${a.id}`] ?? "",
      ),
    );
  return {
    questions,
    completed,
    started,
    active,
    highlights: Object.keys(state).filter(
      (k) => k.startsWith("highlight:") && state[k],
    ).length,
    reviews: questions.reduce((n, q) => n + q.reviews, 0),
    practised: new Set(
      questions.filter((q) => q.reviews > 0).map((q) => q.topic),
    ).size,
    topics: new Set(started.map((b) => b.topic)).size,
  };
}
