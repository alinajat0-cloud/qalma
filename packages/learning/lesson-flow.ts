export type RecallPhase = "attempt" | "compare" | "checked";
export function revealRecall(answer: string): RecallPhase {
  return answer.trim() ? "compare" : "attempt";
}
export function previousIdea(position: number) {
  return Math.max(0, position - 1);
}
export function stageGroups<T>(items: readonly T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / 2) }, (_, index) =>
    items.slice(index * 2, index * 2 + 2),
  );
}
