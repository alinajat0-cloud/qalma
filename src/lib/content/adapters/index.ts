import { normalize } from "../normalize";
import { duplicateOf } from "../deduplicate";
import { validateReuse } from "../licensing";
import type { ContentSource } from "../types";
export const adapters = [
  {
    id: "quran",
    hosts: ["quran.com"],
    mode: "reference-only",
    note: "Verse identifiers; no translations copied.",
  },
  {
    id: "hadith",
    hosts: ["sunnah.com"],
    mode: "disabled",
    note: "Enable only with dataset/API terms and recorded text licences; grader required.",
  },
  {
    id: "institutes",
    hosts: [
      "yaqeeninstitute.org",
      "yaqeeninstitute.ca",
      "seekersguidance.org",
      "www.sapienceinstitute.org",
    ],
    mode: "curator-metadata",
    note: "Label the institution’s perspective; no automatic scraping.",
  },
  {
    id: "academic",
    hosts: [
      "plato.stanford.edu",
      "www.cambridge.org",
      "doi.org",
      "www.mdpi.com",
      "iiit.org",
    ],
    mode: "curator-metadata",
    note: "Publisher metadata and original short summaries only.",
  },
  {
    id: "doaj",
    hosts: ["doaj.org"],
    mode: "curator-metadata",
    note: "Directory discovery; check each publisher’s article licence separately.",
  },
  {
    id: "independent",
    hosts: [] as string[],
    mode: "disabled",
    note: "Per-publication curator allowlist required before ingestion.",
  },
  {
    id: "discussion",
    hosts: ["www.reddit.com"],
    mode: "curator-reference",
    note: "Manually selected public links only; API ingestion disabled without permitted access. No comments or usernames stored.",
  },
] as const;
export function ingestMetadata(input: unknown, existing: ContentSource[] = []) {
  const s = normalize(input);
  const adapter = adapters.find((a) =>
    (a.hosts as readonly string[]).includes(new URL(s.url).hostname),
  );
  if (!adapter || adapter.mode === "disabled")
    throw new Error("Source adapter not enabled; curator approval needed");
  validateReuse(s, "metadata");
  const duplicate = duplicateOf(s, existing);
  return duplicate
    ? { source: duplicate, duplicate: true }
    : { source: { ...s, state: "pending_review" as const }, duplicate: false };
}
