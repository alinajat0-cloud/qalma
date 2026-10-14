import { writeFile } from "node:fs/promises";
import { briefs, getSources } from "../src/lib/content/corpus";
import {
  readingEditions,
  readingEdition,
  readingWordCount,
  sectionPassage,
} from "../src/lib/reading/catalog";
import { tutorReading } from "../src/lib/agents/tutor-reading";
import { groundedQuestion } from "../src/lib/recall/engine";
const ids = [
  ...readingEditions.map((r) => r.id),
  "women-in-islam",
  "islamic-finance",
  "quran-translations",
];
const results = ids.map((id) => {
  const brief = briefs.find((b) => b.id === id),
    r = readingEdition(id);
  return {
    id,
    title: brief?.title ?? id,
    fullReading: !!r,
    wordCount: readingWordCount(id),
    substantial: readingWordCount(id) > 450,
    sourceRecordsResolve:
      !!r && r.sourceIds.every((id) => getSources([id]).length === 1),
    perspectivesLabelled:
      !!r && r.sourceIds.every((id) => !!getSources([id])[0].perspective_label),
    selectedPassagesExplainAndRemember:
      !!r &&
      r.sections.every((section) => {
        const action = tutorReading(id, sectionPassage(section).slice(0, 4000));
        return (
          action.explanation.length > 0 &&
          action.questions.length > 0 &&
          action.questions.every(groundedQuestion)
        );
      }),
    editorialTitleCoverageReview: "pending",
    visualReview: "pending",
    publicationApproved: false,
  };
});
await writeFile(
  "docs/article-release-audit.json",
  JSON.stringify(
    {
      at: new Date().toISOString(),
      scope:
        "Structural checks on 20 priority readings; not a substitute for specialist content or visual review.",
      results,
      releaseApproved: false,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  JSON.stringify({
    checked: results.length,
    substantial: results.filter((r) => r.substantial).length,
    sourceAndTutorChecks: results.filter(
      (r) => r.sourceRecordsResolve && r.selectedPassagesExplainAndRemember,
    ).length,
    releaseApproved: false,
  }),
);
