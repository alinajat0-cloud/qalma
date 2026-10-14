import { briefs } from "../content/corpus";
import { findTerm } from "../learning/glossary";
import { readingEdition, sectionPassage } from "../reading/catalog";
import { createRecall, createTermRecall } from "../recall/engine";
/** Source-bound Tutor actions. No invented concepts or unaudited generated questions. */
export function tutorReading(
  briefId: string,
  selection: string,
  now = new Date(),
) {
  const brief = briefs.find((b) => b.id === briefId);
  if (!brief) throw new Error("Reading not found");
  const text = selection.trim();
  const edition = readingEdition(briefId);
  const section = edition?.sections.find((s) =>
    sectionPassage(s).includes(text),
  );
  const legacy = brief.sections.find((s) => s.text.includes(text));
  const term = findTerm(text);
  const belongs =
    text.length >= 2 &&
    text.length <= 4000 &&
    (section ||
      legacy ||
      brief.overview.includes(text) ||
      brief.why.includes(text));
  if (!belongs) throw new Error("Select text from this reading");
  // Use the section's editorial concept question and full supporting context, rather than a word quiz.
  const questions = term
    ? createTermRecall(term, now)
    : section
      ? createRecall(brief, undefined, now)
          .filter((q) => q.passage === sectionPassage(section))
          .slice(0, 1)
      : createRecall(brief, text, now).slice(0, 1);
  const due = new Date(now);
  due.setDate(due.getDate() + 1);
  return {
    explanation:
      term?.meaning ?? section?.explanation ?? legacy?.text ?? brief.overview,
    sourceIds:
      term?.sourceIds ??
      section?.sourceIds ??
      legacy?.sourceIds ??
      brief.sourceIds,
    questions: questions.map((q) => ({
      ...q,
      due: due.toISOString(),
      interval: 1,
    })),
    mode: "source-bound" as const,
  };
}
