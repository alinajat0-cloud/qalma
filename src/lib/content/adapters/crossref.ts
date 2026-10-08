import { z } from "zod";
import { ingestMetadata } from "./index";
import type { ContentSource } from "../types";
const responseSchema = z.object({
  message: z.object({
    DOI: z.string(),
    title: z.array(z.string()).min(1),
    publisher: z.string(),
    author: z
      .array(z.object({ given: z.string().optional(), family: z.string() }))
      .optional(),
    published: z
      .object({ "date-parts": z.array(z.array(z.number())) })
      .optional(),
  }),
});
/** Explicit curator action only. No article downloads, scheduled scraping, or publishing. */
export async function discoverDOI(
  doi: string,
  existing: ContentSource[] = [],
  fetcher: typeof fetch = fetch,
) {
  if (!/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(doi) || doi.length > 200)
    throw new Error("Invalid DOI");
  const response = await fetcher(
    `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
    {
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: { Accept: "application/json" },
    },
  );
  if (!response.ok)
    throw new Error(`Metadata lookup failed (${response.status})`);
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Empty metadata response");
  let text = "",
    size = 0;
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 250000) throw new Error("Metadata response too large");
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel();
  }
  const m = responseSchema.parse(JSON.parse(text)).message;
  if (m.DOI.toLowerCase() !== doi.toLowerCase())
    throw new Error("DOI identity mismatch");
  const now = new Date().toISOString();
  return ingestMetadata(
    {
      id: `doi-${doi.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      source_type: "ACADEMIC_SCHOLARSHIP",
      author:
        m.author
          ?.map((a) => [a.given, a.family].filter(Boolean).join(" "))
          .join("; ") || "Attribution requires review",
      institution: m.publisher,
      title: m.title[0],
      url: `https://doi.org/${doi}`,
      published_at:
        m.published?.["date-parts"][0]
          ?.map((n, i) => (i ? n.toString().padStart(2, "0") : n.toString()))
          .join("-") ?? null,
      license_type: "unknown",
      license_url: null,
      perspective_label: "Academic record · perspective requires review",
      tradition_label: null,
      school_label: null,
      peer_reviewed: null,
      open_access: null,
      authority_level: 3,
      verification_status: "unverified",
      last_verified_at: null,
      doi: m.DOI,
      verse: null,
      topics: [],
      state: "draft",
      provenance: {
        method: "permitted_api",
        retrieved_at: now,
        note: "Crossref metadata only. DOI registration does not establish peer review, licence, perspective, or suitability.",
      },
    },
    existing,
  );
}
