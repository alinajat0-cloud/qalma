/** Editorial planning, not a promise of available or reviewed lessons. */
export const curriculumRoadmap = [
  {
    id: "prophets",
    title: "The Prophets",
    focus:
      "Revelation, trials and guidance. Sub-Journeys in planning; chronology and sources require review.",
    status: "planned",
  },
  {
    id: "quran",
    title: "Qur’anic ideas",
    focus: "Words, themes and the context of reading",
    status: "planned",
  },
  {
    id: "history",
    title: "Lives & history",
    focus: "Prophetic biography and women in Islamic history",
    status: "planned",
  },
  {
    id: "civilisation",
    title: "A world of knowledge",
    focus: "Manuscripts, cities and intellectual traditions",
    status: "planned",
  },
] as const;
export const publicationRequirements = [
  "Defined learning objective",
  "Claim-to-source mapping",
  "Rights clearance",
  "Editorial check",
  "Qualified specialist review",
  "Recall and accessibility QA",
] as const;
