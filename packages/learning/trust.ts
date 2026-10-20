import editions from "./reading-editions.json";
/** Editorial context only. Publication and metadata checks never imply scholar review. */
export function lessonTrust(lessonId: string) {
  const reading = ["schools-fiqh", "schools-madhhab"].includes(lessonId)
    ? editions.find((e) => e.id === "madhhab")
    : undefined;
  return {
    reviewStatus: "draft" as const,
    reviewer: null,
    knowledgeStatus: reading ? ("known_disagreement" as const) : null,
    disagreement: reading
      ? { body: reading.disagreements, sourceIds: reading.sourceIds }
      : null,
  };
}
