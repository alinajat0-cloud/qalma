export const questions: {
  key: string;
  title: string;
  note: string;
  options: string[];
  multi?: boolean;
}[] = [
  {
    key: "contentDepth",
    title: "How would you like ideas explained?",
    note: "Foundation uses concise explanations and examples. Comfortable connects terminology and context. Deeper adds reasoning and source limits. Available first in selected Hadith and Fiqh lessons.",
    options: ["Foundation", "Comfortable", "Deeper"],
  },
  {
    key: "newToTerminology",
    title: "Make room for unfamiliar words.",
    note: "Choose inline definitions before meeting new Islamic terms. You can change this later.",
    options: ["Introduce terms gradually", "Familiar with the terms"],
  },
  {
    key: "interests",
    title: "Where would you like to begin?",
    note: "Your choice selects your starting Journey.",
    options: ["Foundations", "Hadith", "Fiqh & Madhhabs", "Spirituality"],
  },
];
