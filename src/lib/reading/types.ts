export type ReadingConcept = {
  id: string;
  statement: string;
  explanation: string;
  misconception?: string;
};
export type ReadingSection = {
  id: string;
  title: string;
  authorArgument: string;
  explanation: string;
  why: string;
  sourceIds: string[];
  question: string;
  concepts: ReadingConcept[];
};
export type ReadingEdition = {
  id: string;
  mode: "qalma-edition" | "hosted";
  author: string;
  published: string;
  introduction: string;
  sections: ReadingSection[];
  terms: string[];
  disagreements: string;
  conclusion: string;
  sourceIds: string[];
  rights: { owner: string; licence: string; note: string };
  quote?: { text: string; sourceId: string; attribution: string };
};
