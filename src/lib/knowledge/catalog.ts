import { sources, briefs, topics } from "../content/corpus";
import { glossary } from "../learning/glossary";
import editions from "../../../packages/learning/reading-editions.json";
import { conceptAliases } from "../content/ontology";
import {
  traditions,
  schools,
  type KnowledgeSource,
  type KnowledgeChunk,
} from "./types";
import { normalize } from "./normalize";
const exactTags = (value: string | null, tags: readonly string[]) =>
  value ? tags.filter((t) => normalize(value).includes(normalize(t))) : [];
export const knowledgeSources: KnowledgeSource[] = sources.map((s) => ({
  id: s.id,
  title: s.title,
  author: s.author,
  source_type:
    s.source_type === "PRIMARY"
      ? "PRIMARY"
      : s.source_type === "TRADITIONAL_SCHOLARSHIP"
        ? "TRADITIONAL"
        : s.source_type === "ACADEMIC_SCHOLARSHIP"
          ? "ACADEMIC"
          : s.source_type === "CONTEMPORARY_ISLAMIC_RESEARCH"
            ? "CONTEMPORARY"
            : "PUBLIC_DISCUSSION",
  genre: s.verse
    ? "Qur’an"
    : s.hadith
      ? "Hadith"
      : s.peer_reviewed
        ? "Academic scholarship"
        : "Scholarship / source metadata",
  publication: s.institution,
  year: s.published_at ? Number(s.published_at.slice(0, 4)) || null : null,
  language: null,
  school: exactTags(s.school_label, schools),
  tradition: exactTags(s.tradition_label, traditions),
  discipline: [],
  topics: s.topics,
  authority_level: s.authority_level,
  licence: s.license_type,
  licence_url: s.license_url,
  open_access: s.open_access,
  full_text_available: false,
  doi: s.doi,
  isbn: null,
  url: s.url,
  verification_status: s.verification_status,
  last_verified_at: s.last_verified_at,
  provenance: s.provenance.note,
  perspective: s.perspective_label,
}));
// A verified reference and original note; no external translation is copied or licensed by implication.
knowledgeSources.push({
  id: "agent-quran-2-196",
  title: "Qur’an 2:196",
  author: "Qur’an",
  source_type: "PRIMARY",
  genre: "Qur’an",
  publication: "Quran.com",
  year: null,
  language: "Arabic",
  school: [],
  tradition: [],
  discipline: ["Pilgrimage"],
  topics: ["hajj", "umrah"],
  authority_level: 1,
  licence: "unknown",
  licence_url: null,
  open_access: true,
  full_text_available: false,
  doi: null,
  isbn: null,
  url: "https://quran.com/al-baqarah/196",
  verification_status: "metadata_checked",
  last_verified_at: "2026-10-13",
  provenance:
    "Reference checked on Quran.com; original Qalma explanatory note, not hosted scripture.",
  perspective: "Primary reference; ritual details require interpretation",
});
const aliases = (slug: string) => [
  ...(topics.find((t) => t.slug === slug)?.aliases ?? []),
  ...(conceptAliases[slug] ?? []),
];
export const knowledgeChunks: KnowledgeChunk[] = [
  ...editions.flatMap((r) =>
    r.sections.map((s) => ({
      id: `reading:${r.id}:${s.id}`,
      title: s.title,
      text: [s.authorArgument, s.explanation, s.why, r.disagreements].join(
        "\n\n",
      ),
      topic: r.id,
      aliases: aliases(r.id),
      sourceIds: s.sourceIds,
      kind: "qalma-editorial" as const,
      review: "specialist_review_pending" as const,
    })),
  ),
  ...briefs.flatMap((b) =>
    b.sections.map((s, i) => ({
      id: `brief:${b.id}:${i}`,
      title: `${b.title}: ${s.label}`,
      text: s.text,
      topic: b.topic,
      aliases: aliases(b.topic),
      sourceIds: s.sourceIds,
      kind: "qalma-editorial" as const,
      review: "specialist_review_pending" as const,
    })),
  ),
  ...glossary.map((g) => ({
    id: `term:${g.id}`,
    title: g.title,
    text: `${g.meaning} ${g.usageNote}`,
    topic: g.id,
    aliases: [g.title, ...g.aliases],
    sourceIds: g.sourceIds,
    kind: "qalma-editorial" as const,
    review: "specialist_review_pending" as const,
  })),
  {
    id: "note:pilgrimage",
    title: "Hajj and Umrah",
    text: "Hajj and Umrah are distinct pilgrimages associated with Mecca. Hajj has a prescribed season and a larger sequence of rites; Umrah is the lesser pilgrimage. Qur’an 2:196 names both and discusses completing them and combining them. Qur’an 3:97 grounds the duty of pilgrimage for those able to undertake it. Do not infer that every legal detail or the legal status of Umrah is agreed across schools from these references alone.",
    topic: "hajj-umrah",
    aliases: ["hajj", "umrah", "pilgrimage", "lesser pilgrimage"],
    sourceIds: ["agent-quran-2-196", "quran-3-97", "pluralism-hajj"],
    kind: "qalma-editorial",
    review: "specialist_review_pending",
  },
];
