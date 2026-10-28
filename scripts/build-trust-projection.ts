import { writeFileSync, readFileSync } from "node:fs";
import { resolveLesson } from "../packages/learning/variants";
import { curriculum } from "../packages/learning/graph/registry";
import {
  trustIndex,
  getTrustSummary,
  getSourceContext,
} from "../packages/learning/governance/service";
import { canAccessContent } from "../packages/learning/governance/policy";
import { validateTrust } from "../packages/learning/governance/validate";

const placementValid = (id: string) => {
  const l = curriculum.lessons.find((l) => l.id === id),
    s = curriculum.stages.find((s) => s.id === l?.stageId),
    j = curriculum.journeys.find((j) => j.id === s?.journeyId),
    subject = curriculum.subjects.find(
      (subject) => subject.id === j?.subjectId,
    );
  return (
    !!l &&
    !!s?.lessons.some((m) => m.lessonId === id) &&
    !!j?.stageIds.includes(s!.id) &&
    !!subject?.journeyIds.includes(j!.id)
  );
};
const validation = validateTrust(trustIndex.data, placementValid);
if (validation.errors.length) throw new Error(validation.errors.join("\n"));
const projection = Object.fromEntries(
  trustIndex.data.contents.map((c) => {
    const authoredContent = JSON.stringify(
      ["foundation", "comfortable", "deeper"].map((contentDepth) =>
        resolveLesson(c.id, {
          contentDepth: contentDepth as "foundation" | "comfortable" | "deeper",
          newToTerminology: true,
        }),
      ),
    );
    const snapshot = trustIndex.data.snapshots.find(
      (s) =>
        s.content.id === c.id &&
        s.content.contentVersion === c.contentVersion &&
        s.authoredContent === authoredContent,
    );
    if (!snapshot)
      throw new Error(
        `Authored content changed without a versioned snapshot: ${c.id}`,
      );
    return [
      c.id,
      {
        contentVersion: c.contentVersion,
        betaAccess: canAccessContent(
          trustIndex,
          c.id,
          "beta",
          "learn",
          placementValid(c.id),
        ),
        productionAccess: canAccessContent(
          trustIndex,
          c.id,
          "production",
          "learn",
          placementValid(c.id),
        ),
        summary: getTrustSummary(c.id),
        sources: c.sourceIds
          .map((id) => getSourceContext(c.id, id))
          .filter(Boolean),
        claims: c.claimIds
          .map((id) => trustIndex.claimById.get(id)!)
          .filter(Boolean)
          .map((claim) => ({
            id: claim.id,
            conceptIds: claim.conceptIds,
            sourceIds: claim.evidence.map((e) => e.sourceId),
          })),
      },
    ];
  }),
);
const path = new URL(
  "../packages/learning/governance/publication-projection.json",
  import.meta.url,
);
const output = JSON.stringify(projection, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== output)
    throw new Error(
      "Trust projection is stale; regenerate after human-reviewed ledger changes.",
    );
} else writeFileSync(path, output);
console.log(
  `Trust projection checked: ${Object.keys(projection).length} lessons; ${validation.warnings.length} documented provenance gaps.`,
);
