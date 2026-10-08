export { topics } from "./content/corpus";
export const categories = [
  "Qur’an",
  "Hadith",
  "Theology",
  "Law",
  "Philosophy",
  "History",
  "Society",
  "Spirituality",
  "Civilisation",
  "Contemporary Issues",
  "Islam & Science",
] as const;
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
