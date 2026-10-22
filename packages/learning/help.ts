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
