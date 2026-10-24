/** Planning data, never playable lessons or asserted historical chronology. */
export const prophetsPathway = {
  id: "prophets",
  title: "The Prophets — Revelation, Trials & Guidance",
  status: "planned",
  chronology:
    "Grouping and chronology require qualified review; this is not a definitive timeline.",
  stages: [
    { id: "origins", title: "Origins", outline: [] },
    { id: "abrahamic", title: "The Abrahamic story", outline: [] },
    {
      id: "yusuf",
      title: "Yusuf",
      outline: [
        "Dream",
        "Brothers and the well",
        "Egypt",
        "Trials and prison",
        "Dreams and authority",
        "Famine and reunion",
        "Forgiveness and reflection",
      ],
    },
    {
      id: "musa",
      title: "Musa & Bani Isra’il",
      outline: [
        "Birth and palace",
        "Exile and Madyan",
        "Revelation",
        "Pharaoh and signs",
        "Exodus and the sea",
        "Sinai and covenant",
        "Later trials",
      ],
    },
    { id: "bani-israil", title: "Prophets of Bani Isra’il", outline: [] },
    { id: "isa", title: "Isa", outline: [] },
    { id: "muhammad", title: "Muhammad ﷺ", outline: [] },
  ],
  lessonLayers: [
    "Story",
    "Source context",
    "Meaning",
    "Trials",
    "Response",
    "Concepts",
    "Memory",
  ],
  visualPolicy:
    "No depictions of prophets. Landscapes, source-cleared objects and maps only.",
} as const;
export const futureFamilies = [
  "Qur’an",
  "Prophets",
  "Seerah",
  "Islamic History",
  "Civilisation",
  "Theology",
  "Philosophy",
  "Scholars",
  "Arabic Islamic Vocabulary",
  "Women in Islamic History",
  "Al-Andalus",
  "Science & Knowledge Traditions",
  "Modern Muslim World",
];
