import type { Curriculum } from "./schema";
import { createCurriculumIndex } from "./index";
/** Returns every issue so editorial tooling can fix a graph in one pass. */
export function validateCurriculum(
  data: Curriculum,
  expectedLessonIds: string[],
  betaIds: ReadonlySet<string> = new Set(),
) {
  const errors: string[] = [],
    warnings: string[] = [];
  const unique = (values: (string | number)[], label: string) => {
    if (new Set(values).size !== values.length)
      errors.push(`Duplicate ${label}`);
  };
  for (const [name, rows] of Object.entries({
    domains: data.domains,
    subjects: data.subjects,
    journeys: data.journeys,
    stages: data.stages,
    lessons: data.lessons,
  }))
    unique(
      rows.map((r) => r.id),
      `${name} ID`,
    );
  unique(data.conceptIds, "concept ID");
  const index = createCurriculumIndex(data),
    concepts = new Set(data.conceptIds);
  unique(
    data.domains.map((d) => d.order),
    "domain order",
  );
  for (const d of data.domains) {
    unique(d.subjectIds, "subject membership");
    unique(
      data.subjects.filter((s) => s.domainId === d.id).map((s) => s.order),
      `subject order in ${d.id}`,
    );
    for (const id of d.subjectIds)
      if (index.getSubject(id)?.domainId !== d.id)
        errors.push(`Invalid subject ${id} in ${d.id}`);
  }
  for (const s of data.subjects) {
    if (!index.getDomain(s.domainId)?.subjectIds.includes(s.id))
      errors.push(`Missing parent domain for ${s.id}`);
    unique(s.journeyIds, "journey membership");
    unique(
      data.journeys.filter((j) => j.subjectId === s.id).map((j) => j.order),
      `journey order in ${s.id}`,
    );
    for (const id of s.journeyIds)
      if (index.getJourney(id)?.subjectId !== s.id)
        errors.push(`Invalid journey ${id} in ${s.id}`);
  }
  for (const j of data.journeys) {
    if (!index.getSubject(j.subjectId)?.journeyIds.includes(j.id))
      errors.push(`Missing parent subject for ${j.id}`);
    unique(j.stageIds, "stage membership");
    unique(
      data.stages.filter((s) => s.journeyId === j.id).map((s) => s.order),
      `stage order in ${j.id}`,
    );
    for (const id of j.stageIds)
      if (index.getStage(id)?.journeyId !== j.id)
        errors.push(`Invalid stage ${id} in ${j.id}`);
    for (const id of j.recommendedNextJourneyIds)
      if (!index.getJourney(id)) errors.push(`Missing next journey ${id}`);
    if (j.status === "playable" && !j.stageIds.length)
      errors.push(`Empty released journey ${j.id}`);
  }
  const membership = new Map<string, number>();
  for (const s of data.stages) {
    if (!index.getJourney(s.journeyId)?.stageIds.includes(s.id))
      errors.push(`Missing parent journey for ${s.id}`);
    unique(
      s.lessons.map((m) => m.order),
      `lesson order in ${s.id}`,
    );
    if (s.status === "playable" && !s.lessons.length)
      errors.push(`Empty released stage ${s.id}`);
    for (const m of s.lessons) {
      membership.set(m.lessonId, (membership.get(m.lessonId) ?? 0) + 1);
      if (index.lessonById.get(m.lessonId)?.stageId !== s.id)
        errors.push(`Invalid lesson ${m.lessonId} in ${s.id}`);
    }
  }
  for (const id of expectedLessonIds)
    if (!index.lessonById.has(id)) errors.push(`Unmapped live lesson ${id}`);
  for (const l of data.lessons) {
    if (membership.get(l.id) !== 1)
      errors.push(`Lesson ${l.id} must belong to exactly one stage`);
    if (!expectedLessonIds.includes(l.id))
      errors.push(`Unknown lesson content ${l.id}`);
    if (!l.primaryConceptIds.length)
      errors.push(`Missing primary concept ${l.id}`);
    if (l.primaryConceptIds.length > 1)
      warnings.push(`Broad primary targets: ${l.id}`);
    for (const id of [...l.primaryConceptIds, ...l.reinforcementConceptIds])
      if (!concepts.has(id)) errors.push(`Missing concept ${id}`);
  }
  for (const r of [...data.journeys, ...data.stages, ...data.lessons])
    for (const p of r.prerequisites)
      if (!concepts.has(p.conceptId))
        errors.push(`Invalid prerequisite ${p.conceptId} on ${r.id}`);
  const edges = new Map<string, string[]>();
  for (const l of data.lessons) {
    const prerequisites = index.getPrerequisites(l.id);
    for (const target of l.primaryConceptIds)
      edges.set(target, [
        ...(edges.get(target) ?? []),
        ...prerequisites
          .filter((p) => p.mode === "required")
          .map((p) => p.conceptId),
      ]);
    if (index.released(l.id, betaIds))
      for (const p of prerequisites.filter((p) => p.mode === "required")) {
        if (
          !data.lessons.some(
            (provider) =>
              provider.primaryConceptIds.includes(p.conceptId) &&
              index.released(provider.id, betaIds),
          )
        )
          errors.push(
            `Unavailable prerequisite provider ${p.conceptId} for ${l.id}`,
          );
      }
  }
  function cycles(graph: Map<string, string[]>, label: string) {
    const visiting = new Set<string>(),
      visited = new Set<string>();
    function visit(id: string) {
      if (visiting.has(id)) {
        errors.push(`${label} cycle at ${id}`);
        return;
      }
      if (visited.has(id)) return;
      visiting.add(id);
      for (const next of graph.get(id) ?? []) visit(next);
      visiting.delete(id);
      visited.add(id);
    }
    for (const id of graph.keys()) visit(id);
  }
  cycles(edges, "Prerequisite");
  cycles(
    new Map(data.journeys.map((j) => [j.id, j.recommendedNextJourneyIds])),
    "Journey",
  );
  if (!index.getJourney(data.defaultStartingJourneyId))
    errors.push("Invalid default starting journey");
  return { errors: [...new Set(errors)], warnings };
}
