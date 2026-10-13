import { mkdir, writeFile, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { ReviewQueue, ReviewCandidate } from "./ingestion-agent";
/** Durable single-host admin queue, never used inside Vercel's ephemeral filesystem. */
export class FileReviewQueue implements ReviewQueue {
  constructor(private directory: string) {}
  async sources() {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    const files = (await readdir(this.directory)).filter((f) =>
      /^[a-f0-9]{64}\.json$/.test(f),
    );
    return Promise.all(
      files.map(async (f) => {
        const candidate = JSON.parse(
          await readFile(resolve(this.directory, f), "utf8"),
        ) as ReviewCandidate;
        return candidate.source;
      }),
    );
  }
  async enqueue(candidate: ReviewCandidate) {
    if (!/^[a-f0-9]{64}$/.test(candidate.id))
      throw new Error("Invalid queue ID");
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    try {
      await writeFile(
        resolve(this.directory, `${candidate.id}.json`),
        JSON.stringify(candidate, null, 2),
        { flag: "wx", mode: 0o600 },
      );
    } catch (error) {
      if (!(
        error instanceof Error &&
        "code" in error &&
        error.code === "EEXIST"
      ))
        throw error;
    }
  }
}
