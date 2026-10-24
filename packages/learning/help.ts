import { resolveLesson } from "./variants";
export const helpActions = [
  "Explain differently",
  "Give me an example",
  "Why does this matter?",
  "Go deeper",
] as const;
export type HelpAction = (typeof helpActions)[number];
/** Use attached authored material first; absence is not permission to invent. */
export function authoredHelp(lessonId: string, action: HelpAction) {
  const lesson = resolveLesson(lessonId, {
    contentDepth: action === "Go deeper" ? "deeper" : "foundation",
    newToTerminology: false,
  });
  if (!lesson) return null;
  const purpose: Record<string, string> = {
    "hadith-hadith":
      "Separating a report’s words from its transmission history helps you ask two different questions instead of assuming a chain of names proves reliability.",
    "hadith-isnad":
      "Tracing transmission makes attribution visible. Reliability still needs scholarly examination; a route is not a verdict.",
    "schools-fiqh":
      "Distinguishing guidance from human understanding helps you see why interpretation requires careful reasoning, rather than treating every explanation as the text itself.",
    "schools-madhhab":
      "Seeing a school as a continuing tradition of study helps you understand its methods, rather than reducing it to a single person’s opinion.",
  };
  if (action === "Why does this matter?" && purpose[lessonId])
    return { text: purpose[lessonId], sourceIds: lesson.sourceIds };
  const block =
    action === "Go deeper"
      ? (lesson.blocks.find((b) => b.id === "reading-context") ??
        lesson.blocks.find((b) => b.id === "depth-context"))
      : action === "Give me an example"
        ? lesson.blocks.find((b) => b.id === "everyday-example")
        : action === "Why does this matter?"
          ? lesson.blocks.find((b) => b.type === "application")
          : (lesson.blocks.find((b) => b.id === "plain-explanation") ??
            lesson.blocks.find((b) => b.type === "explanation"));
  return block && "body" in block
    ? { text: block.body, sourceIds: lesson.sourceIds }
    : null;
}
/** A flag alone is not proof of an authenticated, released semantic capability. */
export function availableHelpActions(lessonId: string, semanticReady = false) {
  return helpActions.filter(
    (action) =>
      authoredHelp(lessonId, action) ||
      (semanticReady &&
        (action === "Explain differently" || action === "Give me an example")),
  );
}
