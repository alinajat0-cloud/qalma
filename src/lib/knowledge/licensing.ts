import type { KnowledgeSource } from "./types";
export function licensing(s: KnowledgeSource) {
  return {
    metadata: true,
    fullText: !!s.licence_url && /^(CC0|CC BY|CC BY-SA)$/.test(s.licence),
    note: "Open access is not permission to republish; require an item-level licence and human review.",
  };
}
