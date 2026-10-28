import editions from "./reading-editions.json";
import { getPublishedTrust } from "./governance/public";
/** Editorial context only. Publication and metadata checks never imply scholar review. */
export function lessonTrust(lessonId: string) {
  const reading = ["schools-fiqh", "schools-madhhab"].includes(lessonId)
    ? editions.find((e) => e.id === "madhhab")
    : undefined;
  return {
    reviewStatus: getPublishedTrust(lessonId)?.summary.editorialStatus ?? "draft",
    reviewer: null,
    knowledgeStatus: reading ? ("known_disagreement" as const) : null,
    disagreement: reading
      ? { body: reading.disagreements, sourceIds: reading.sourceIds }
      : null,
  };
}
