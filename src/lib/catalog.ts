export const categories = [
  "Qur’an",
  "Hadith",
  "Theology",
  "Fiqh",
  "Philosophy",
  "History",
  "Society",
  "Ethics",
  "Civilisation",
] as const;
export const topics = [
  {
    slug: "free-will-qadr",
    title: "Free Will & Qadr",
    category: "Theology",
    description: "Divine decree, human agency, and the questions between them.",
    number: "01",
  },
  {
    slug: "hadith-preservation",
    title: "The preservation of hadith",
    category: "Hadith",
    description:
      "Transmission, memory, and the development of a scholarly discipline.",
    number: "02",
  },
  {
    slug: "al-andalus",
    title: "Al-Andalus",
    category: "History",
    description:
      "A meeting place of languages, ideas, and intellectual traditions.",
    number: "03",
  },
  {
    slug: "charity",
    title: "The ethics of giving",
    category: "Ethics",
    description: "Charity, responsibility, and the common good.",
    number: "04",
  },
  {
    slug: "prophethood",
    title: "Prophethood",
    category: "Qur’an",
    description: "Revelation, messengers, and moral responsibility.",
    number: "05",
  },
  {
    slug: "islamic-finance",
    title: "Islamic finance",
    category: "Fiqh",
    description:
      "Trade, fairness, and differing approaches to financial ethics.",
    number: "06",
  },
  {
    slug: "women-in-islam",
    title: "Women in Islam",
    category: "Society",
    description: "Texts, interpretive traditions, and historical experiences.",
    number: "07",
  },
  {
    slug: "islamic-philosophy",
    title: "Reason & revelation",
    category: "Philosophy",
    description: "Questions at the meeting of philosophy and theology.",
    number: "08",
  },
  {
    slug: "islamic-golden-age",
    title: "Cultures of knowledge",
    category: "Civilisation",
    description: "Books, translation, and institutions of learning.",
    number: "09",
  },
];
export const sourceTypes = {
  QURAN: { label: "Qur’an", group: "Primary", color: "emerald" },
  HADITH: { label: "Hadith", group: "Primary", color: "blue" },
  TAFSIR: { label: "Tafsir", group: "Classical", color: "gold" },
  FIQH: { label: "Fiqh", group: "Classical", color: "gold" },
  THEOLOGY: { label: "Theology", group: "Classical", color: "gold" },
  MODERN_SCHOLAR: {
    label: "Modern scholarship",
    group: "Interpretation",
    color: "purple",
  },
  ACADEMIC: { label: "Academic", group: "Research", color: "purple" },
  HISTORICAL: { label: "Historical", group: "History", color: "blue" },
  COMMUNITY: { label: "Community", group: "Opinion", color: "neutral" },
} as const;
export type SourceType = keyof typeof sourceTypes;
export type SourceRecord = {
  id: string;
  type: SourceType;
  title: string;
  reference: string;
  text?: string;
  arabic?: string;
  translationAttribution?: string;
  url?: string;
  verified: boolean;
};
