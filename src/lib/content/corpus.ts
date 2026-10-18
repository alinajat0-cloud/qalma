import seed from "./seed.json";
import canonicalSources from "../../../packages/learning/sources.json";
import {
  sourceSchema,
  type Topic,
  type Brief,
  type ReadingPath,
} from "./types";
import { orderByAuthority } from "./classify";
export const sources = canonicalSources.map((s) => sourceSchema.parse(s));
export const topics: Topic[] = seed.topics;
export const briefs: Brief[] = seed.briefs as Brief[];
export const readingPaths: ReadingPath[] = seed.paths;
export const authors = seed.authors;
export const prompts = briefs
  .slice(0, 20)
  .map((b) => ({ id: b.id, question: b.prompt, topic: b.topic }));
export const learningPaths = readingPaths.filter((p) =>
  ["qadr", "verses", "hadith", "philosophy", "today"].includes(p.id),
);
export const privateCollection = {
  id: "understand",
  title: "Things I want to understand",
  description: "Your private reading collection, saved only in this browser.",
  topics: [],
  items: [],
} satisfies ReadingPath;
export function getSources(ids: string[]) {
  return orderByAuthority(
    ids.map((id) => {
      const s = sources.find((s) => s.id === id);
      if (!s) throw new Error(`Unknown source: ${id}`);
      return s;
    }),
  );
}
export function visibleBriefs(preview: boolean) {
  return briefs.filter(
    (b) => b.state === "published" || (preview && b.state === "pending_review"),
  );
}
