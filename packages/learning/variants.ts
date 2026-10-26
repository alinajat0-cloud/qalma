import editions from "./reading-editions.json";
import { lessons } from "./curriculum";
import type { PersonalLearningProfile } from "./model";
import type { LessonBlock } from "./lesson-blocks";

// Small editorial pilot; both representations retain the original evidence and concept IDs.
const pilot: Record<
  string,
  { simple: string; example: string; recall: string }
> = {
  "hadith-hadith": {
    simple:
      "A report has words and a history of how those words reached us. Scholars examine both. Having a chain of names does not automatically make a report reliable.",
    example:
      "Imagine receiving a message through several people. Asking who passed it along differs from asking what the message says. This is an analogy, not evidence for grading a hadith.",
    recall: "What two things would you ask about a transmitted report?",
  },
  "hadith-isnad": {
    simple:
      "Isnad means a report’s chain of transmission. It tells us who is said to have passed the report along. The chain itself still needs scholarly examination.",
    example:
      "A list of people who passed on a message helps trace its route. The list alone does not tell you whether each person transmitted it reliably. This is an analogy only.",
    recall:
      "What does a chain of transmission tell us, and what does it not prove?",
  },
  "schools-fiqh": {
    simple:
      "Fiqh is human scholarly understanding of practical religious duties. Understanding guidance involves interpretation; it is not the same thing as the guidance itself.",
    example:
      "Distinguish a text from a careful explanation of it. The explanation involves reasoning. This analogy does not decide which religious ruling to follow.",
    recall: "Why is scholarly understanding different from divine guidance?",
  },
  "schools-madhhab": {
    simple:
      "A madhhab is a school of legal interpretation, with developed methods and a body of scholarship. It is more than one person’s isolated opinion.",
    example:
      "Think of a continuing tradition of study, rather than a single answer written on a page. This is an analogy for a school, not a ruling about which school to follow.",
    recall: "What makes a school more than one opinion?",
  },
};
export function resolveLesson(
  id: string,
  preferences: Pick<
    PersonalLearningProfile,
    "contentDepth" | "newToTerminology"
  >,
) {
  const lesson = lessons.find((l) => l.id === id);
  if (!lesson) return null;
  const variant = pilot[id];
  let blocks: LessonBlock[] = [...lesson.blocks];
  if (variant) {
    if (preferences.contentDepth === "foundation") {
      blocks = blocks.filter(
        (b) => !["keyTerm", "reflection", "summary"].includes(b.type),
      );
      blocks.splice(
        1,
        0,
        {
          id: "plain-explanation",
          type: "explanation",
          title: "The idea in everyday words",
          body: variant.simple,
        },
        {
          id: "everyday-example",
          type: "explanation",
          title: "An analogy to try",
          body: variant.example,
        },
      );
      blocks = blocks.map((b) =>
        b.type === "shortRecall" ? { ...b, title: variant.recall } : b,
      );
    } else if (preferences.contentDepth === "deeper") {
      blocks.splice(1, 0, {
        id: "depth-context",
        type: "explanation",
        title: "Keep the qualification",
        body: `${lesson.term.meaning} ${lesson.term.literal}`,
      });
      blocks = blocks.map((b) =>
        b.type === "shortRecall"
          ? {
              ...b,
              title: `${b.title} Explain the distinction and one limit of this introduction.`,
            }
          : b,
      );
    }
  }
  if (!variant && preferences.contentDepth === "deeper") {
    blocks.splice(2, 0, {
      id: "depth-context",
      type: "explanation",
      title: "Look a little closer",
      body: `${lesson.term.literal} ${lesson.term.usageNote}`,
    });
  }
  const reading =
    preferences.contentDepth === "deeper" && variant
      ? editions.find(
          (e) =>
            e.id ===
            (lesson.journey === "hadith" ? "hadith-preservation" : "madhhab"),
        )
      : undefined;
  const section = reading?.sections.find(
    (s) => s.id === (lesson.journey === "hadith" ? "chain" : "part-1"),
  );
  if (section)
    blocks.splice(blocks.length - 1, 0, {
      id: "reading-context",
      type: "sourceContext",
      title: section.title,
      body: `${section.explanation} ${section.why}`,
      sourceIds: section.sourceIds,
    });
  if (preferences.contentDepth === "deeper" && id === "hadith-isnad") {
    blocks.splice(blocks.length - 1, 0, {
      id: "material-context",
      type: "image",
      title: "A page carried forward",
      assetKey: "met-756811",
      caption:
        "A later example of manuscript culture, not evidence for the reliability of a report.",
      credit: "The Metropolitan Museum of Art · 756811 · CC0",
    });
  }
  // Both depths expose the same provenance, including the optional deeper reading.
  const canonicalReading = variant
    ? editions.find(
        (e) =>
          e.id ===
          (lesson.journey === "hadith" ? "hadith-preservation" : "madhhab"),
      )
    : undefined;
  const readingSourceIds =
    canonicalReading?.sections.find(
      (s) => s.id === (lesson.journey === "hadith" ? "chain" : "part-1"),
    )?.sourceIds ?? [];
  return {
    ...lesson,
    blocks,
    sourceIds: [
      ...new Set([
        ...readingSourceIds,
        ...lesson.term.sourceIds,
        ...lesson.blocks.flatMap((b) =>
          b.type === "sourceContext" ? b.sourceIds : [],
        ),
      ]),
    ],
    terminology: preferences.newToTerminology ? lesson.conceptIds : [],
    variant:
      variant || preferences.contentDepth === "deeper"
        ? preferences.contentDepth
        : ("shared" as const),
  };
}
