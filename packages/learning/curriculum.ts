import type { LessonBlock } from "./lesson-blocks";
import { representativeLessons } from "./representative-lessons";
import { glossary } from "./glossary";
export const journeys = [
  {
    id: "foundations",
    title: "A place to begin",
    subject: "Foundations",
    purpose: "Meet the ideas that give everyday practice its meaning.",
    level: "Starting out",
    symbol: "◒",
    terms: ["islam", "iman", "tawhid", "niyyah", "ihsan"],
  },
  {
    id: "hadith",
    title: "Following the thread",
    subject: "Hadith",
    purpose: "Discover how reports are transmitted, read and understood.",
    level: "Building foundations",
    symbol: "◎",
    terms: ["hadith", "sunnah", "isnad", "matn", "sahih"],
  },
  {
    id: "schools",
    title: "Different paths, shared questions",
    subject: "Fiqh & Madhhabs",
    purpose: "Understand the language of legal reasoning and disagreement.",
    level: "Intermediate",
    symbol: "⌘",
    terms: ["madhhab", "fiqh", "ijtihad", "qiyas", "ijma"],
  },
  {
    id: "character",
    title: "The inner life",
    subject: "Spirituality",
    purpose: "Explore intention, patience and care, one idea at a time.",
    level: "All levels",
    symbol: "✧",
    terms: ["ikhlas", "sabr", "tawakkul", "dhikr", "muhasabah"],
  },
];
export const lessons = journeys.flatMap((j) =>
  j.terms.map((id, index) => {
    const term = glossary.find((t) => t.id === id)!;
    return {
      id: `${j.id}-${id}`,
      journey: j.id,
      index,
      term,
      title: `Understanding ${term.title}`,
      minutes: 5,
      question: `How would you explain ${term.title} to someone encountering it for the first time?`,
      conceptIds: [id],
      blocks: [
        {
          id: "opening",
          type: "openingQuestion",
          title: `Where does ${term.title} fit?`,
          body: "Start with the idea, then connect it to a situation you recognise.",
        },
        { id: "term", type: "keyTerm", conceptId: id },
        {
          id: "reflection",
          type: "reflection",
          title: "Make a connection",
          body: `Where might the distinction in this explanation of ${term.title} be useful? Write an example or a question you still have.`,
        },
        {
          id: "context",
          type: "sourceContext",
          title: "Read with context",
          body: term.usageNote,
          sourceIds: term.sourceIds,
        },
        {
          id: "recall",
          type: "shortRecall",
          title: `How would you explain ${term.title} in your own words?`,
          reference: term.meaning,
        },
      ] as LessonBlock[],
      ...representativeLessons[`${j.id}-${id}`],
    };
  }),
);
export function recommendJourney(interests: string[]) {
  return (
    journeys.find((j) => interests.includes(j.subject))?.id ?? "foundations"
  );
}
