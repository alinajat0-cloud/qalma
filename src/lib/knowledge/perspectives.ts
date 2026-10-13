import type { Evidence } from "./types";
export function perspectives(evidence: Evidence[]) {
  const labels = [
    ...new Set(evidence.flatMap((e) => e.sources.map((s) => s.perspective))),
  ];
  return {
    labels,
    coverage: [
      ...new Set(
        evidence.flatMap((e) => e.sources.flatMap((s) => s.tradition)),
      ),
    ],
    note: "These are the perspectives represented in the retrieved material, not a claim of consensus or exhaustive coverage. Untagged sources are not assigned a tradition by inference.",
  };
}
