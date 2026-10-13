export type InferenceScores = {
  entailment: number;
  contradiction: number;
  neutral: number;
};
export type TutorIdea = {
  id: string;
  statement: string;
  explanation: string;
  misconception?: string;
};
export type TutorEvidence = {
  ideas: TutorIdea[];
  context: string;
  why: string;
  qualification: string;
};
export type TutorResult = {
  mode: "semantic" | "self-review";
  summary: string;
  understood: string[];
  revisit: string[];
  corrections: string[];
  strongerAnswer: string;
  why: string;
  qualification: string;
  copied: boolean;
  assessed: number;
  total: number;
};
