import type { Evidence } from "../../knowledge/types";
export type Claim = { text: string; evidenceIds: string[] };
export function validateClaims(claims: Claim[], evidence: Evidence[]) {
  for (const c of claims) {
    const rows = c.evidenceIds.map((id) =>
      evidence.find((e) => e.chunk.id === id),
    );
    if (!rows.length || rows.some((r) => !r))
      throw new Error("Unretrieved citation rejected");
    const sourceText = rows
      .flatMap((r) => r!.sources.map((s) => s.title))
      .join(" ");
    for (const ref of c.text.match(/\b\d{1,3}:\d{1,3}\b/g) ?? [])
      if (
        !new Set<string>(sourceText.match(/\b\d{1,3}:\d{1,3}\b/g) ?? []).has(
          ref,
        )
      )
        throw new Error("Unsupported scripture reference rejected");
    if (/https?:\/\//i.test(c.text))
      throw new Error(
        "Generated URLs are not permitted; resolve citation links from records",
      );
    // External quotations cannot be authenticated against original editorial notes.
    if (/[\u0600-\u06ff]/.test(c.text) || /[“”"]/.test(c.text))
      throw new Error(
        "Generated scripture or quotations require a licensed exact-text connector",
      );
  }
}
export function citations(claims: Claim[], evidence: Evidence[]) {
  const ids = new Set(claims.flatMap((c) => c.evidenceIds));
  return [
    ...new Map(
      evidence
        .filter((e) => ids.has(e.chunk.id))
        .flatMap((e) =>
          e.sources.map(
            (s) =>
              [
                s.id,
                {
                  id: s.id,
                  title: s.title,
                  url: s.url,
                  type: s.source_type,
                  perspective: s.perspective,
                  verification: s.verification_status,
                },
              ] as const,
          ),
        ),
    ).values(),
  ];
}
