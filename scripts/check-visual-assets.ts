import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  assetEntries,
  validateContentMappings,
  nativeFallbacks,
  validateAssetRegistry,
} from "../packages/visuals/registry";
const result = validateAssetRegistry();
result.errors.push(...validateContentMappings());
for (const a of assetEntries) {
  const file = path.resolve("apps/mobile/assets/approved", a.file);
  if (!fs.existsSync(file)) {
    result.errors.push(`missing_file:${a.key}`);
    continue;
  }
  const b = fs.readFileSync(file);
  if (createHash("sha256").update(b).digest("hex") !== a.sha256)
    result.errors.push(`changed_source_bytes:${a.key}`);
  const signature =
    b[0] === 0xff && b[1] === 0xd8
      ? "jpeg"
      : b.subarray(0, 4).toString("hex") === "89504e47"
        ? "png"
        : b.subarray(4, 8).toString() === "ftyp"
          ? "mp4"
          : "unknown";
  if (signature !== a.format)
    result.errors.push(`unloadable_signature:${a.key}`);
}
console.log(
  JSON.stringify(
    {
      ...result,
      files: assetEntries.length,
      totalBytes: assetEntries.reduce((n, a) => n + a.bytes, 0),
      largest: [...assetEntries]
        .sort((a, b) => b.bytes - a.bytes)
        .slice(0, 5)
        .map((a) => ({ key: a.key, bytes: a.bytes })),
    },
    null,
    2,
  ),
);
if (
  result.errors.length ||
  (process.argv.includes("--release") &&
    result.missingCore.some((k) => !nativeFallbacks[k]))
)
  process.exitCode = 1;
