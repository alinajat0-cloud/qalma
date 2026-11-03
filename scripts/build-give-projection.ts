import { readFileSync, writeFileSync } from "node:fs";
import { buildGiveProjection } from "../packages/giving/maturity/projection";
const path = new URL(
  "../packages/giving/maturity/publication-projection.json",
  import.meta.url,
);
const check = process.argv.includes("--check");
const now = check
  ? new Date(JSON.parse(readFileSync(path, "utf8")).generatedAt)
  : new Date();
const output =
  JSON.stringify(buildGiveProjection(undefined, now), null, 2) + "\n";
if (check) {
  if (readFileSync(path, "utf8") !== output)
    throw new Error(
      "Give projection is stale; regenerate after reviewed registry changes.",
    );
} else writeFileSync(path, output);
console.log(
  "Give public projection verified; editorial records are not device inputs.",
);
