import { topics } from "../content/corpus";
import { normalize } from "./normalize";
import type { AcademicWork } from "../academic/discovery";
import type { KnowledgeSource } from "./types";
export function classifyWork(w: AcademicWork): KnowledgeSource {
  return {
    id: w.id,
    title: w.title,
    author: w.authors.join("; ") || "Unknown",
    source_type: "ACADEMIC",
    genre: "Scholarly metadata candidate; publication type unverified",
    publication: w.publication,
    year: w.year,
    language: null,
    school: [],
    tradition: [],
    discipline: [],
    topics: [
      ...new Set([
        ...w.topics,
        ...topics
          .filter((t) =>
            [t.title, ...t.aliases].some((a) =>
              normalize(`${w.title} ${w.topics.join(" ")}`).includes(
                normalize(a),
              ),
            ),
          )
          .map((t) => t.slug),
      ]),
    ],
    authority_level: 3,
    licence: w.licence ?? "unknown",
    licence_url: w.licence?.startsWith("https://") ? w.licence : null,
    open_access: w.openAccess,
    full_text_available: !!w.fullTextUrl,
    doi: w.doi,
    isbn: null,
    url: w.url,
    verification_status: "unverified",
    last_verified_at: null,
    provenance: `Metadata discovered through ${w.provider}; discovery does not establish peer review, authority or attribution.`,
    perspective: "Academic candidate; school and tradition require review",
  };
}
