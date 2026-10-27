import { journeys, lessons } from "../curriculum";
import { glossary } from "../glossary";
import { subjectDefinitions, domainTitles } from "./taxonomy";
import type { Curriculum, Stage } from "./schema";
// Explicit memberships preserve the previously exposed stage IDs. No array chunking.
const stageDefinitions: [string, string, string[]][] = [
  [
    "foundations-0",
    "Belief and belonging",
    ["foundations-islam", "foundations-iman"],
  ],
  [
    "foundations-1",
    "Oneness and intention",
    ["foundations-tawhid", "foundations-niyyah"],
  ],
  ["foundations-2", "Excellence in practice", ["foundations-ihsan"]],
  [
    "hadith-0",
    "Reports and prophetic practice",
    ["hadith-hadith", "hadith-sunnah"],
  ],
  ["hadith-1", "Chains and texts", ["hadith-isnad", "hadith-matn"]],
  ["hadith-2", "Understanding reliability", ["hadith-sahih"]],
  [
    "schools-0",
    "Schools and interpretation",
    ["schools-madhhab", "schools-fiqh"],
  ],
  ["schools-1", "Reasoning and analogy", ["schools-ijtihad", "schools-qiyas"]],
  ["schools-2", "Agreement and its scope", ["schools-ijma"]],
  [
    "character-0",
    "Sincerity and patience",
    ["character-ikhlas", "character-sabr"],
  ],
  [
    "character-1",
    "Reliance and remembrance",
    ["character-tawakkul", "character-dhikr"],
  ],
  ["character-2", "Reflecting on action", ["character-muhasabah"]],
];
const release = { status: "playable", editorialStatus: "draft" } as const;
const subjectForJourney: Record<string, string> = {
  foundations: "foundations",
  hadith: "hadith",
  schools: "madhhabs",
  character: "spirituality",
};
const domainDefinitions = Object.entries(domainTitles).map(([id, title]) => ({
  id,
  title,
  subjectIds: subjectDefinitions.filter((s) => s[2] === id).map((s) => s[0]),
}));
const stages: Stage[] = stageDefinitions.map(([id, title, ids]) => ({
  ...release,
  id,
  title,
  description: title,
  journeyId: id.slice(0, id.lastIndexOf("-")),
  order: Number(id.slice(-1)),
  lessons: ids.map((lessonId, order) => ({ lessonId, order, required: true })),
  prerequisites:
    id === "hadith-1" || id === "hadith-2"
      ? [
          {
            conceptId: "hadith",
            mode: "recommended",
            minimumState: "developing",
          },
        ]
      : id === "schools-1" || id === "schools-2"
        ? [
            {
              conceptId: "fiqh",
              mode: "recommended",
              minimumState: "developing",
            },
          ]
        : [],
}));
/** Canonical taxonomy; existing beta releases retain their truthful draft editorial status. */
export const curriculum: Curriculum = {
  version: 1,
  defaultStartingJourneyId: "foundations",
  domains: domainDefinitions.map((d, order) => ({
    ...d,
    order,
    description: d.title,
  })),
  subjects: subjectDefinitions.map(([id, title, domainId]) => {
    const domain = domainDefinitions.find((d) => d.id === domainId)!;
    const journeyIds = journeys
      .filter((j) => subjectForJourney[j.id] === id)
      .map((j) => j.id);
    return {
      id,
      title,
      description: title,
      domainId,
      order: domain.subjectIds.indexOf(id),
      journeyIds,
      status: journeyIds.length ? "playable" : "planned",
      editorialStatus: "draft",
    };
  }),
  journeys: journeys.map((j, order) => ({
    ...release,
    id: j.id,
    subjectId: subjectForJourney[j.id],
    title: j.title,
    description: j.purpose,
    order,
    stageIds: stages.filter((s) => s.journeyId === j.id).map((s) => s.id),
    prerequisites: [],
    recommendedNextJourneyIds: (
      {
        foundations: ["character"],
        character: ["hadith"],
        hadith: ["schools"],
        schools: [],
      } as Record<string, string[]>
    )[j.id],
    estimatedLessons: j.terms.length,
  })),
  stages,
  lessons: lessons.map((l) => ({
    ...release,
    id: l.id,
    stageId: stages.find((s) => s.lessons.some((m) => m.lessonId === l.id))!.id,
    primaryConceptIds: [l.term.id],
    reinforcementConceptIds: l.conceptIds.filter((id) => id !== l.term.id),
    prerequisites: [],
  })),
  conceptIds: glossary.map((c) => c.id),
};
