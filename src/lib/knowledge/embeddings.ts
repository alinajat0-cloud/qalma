export interface Embedder {
  embed(texts: string[]): Promise<number[][]>;
}
export function cosine(a: number[], b: number[]) {
  if (
    !a.length ||
    a.length !== b.length ||
    [...a, ...b].some((v) => !Number.isFinite(v))
  )
    throw new Error("Invalid embedding dimensions or values");
  const norm = Math.hypot(...a) * Math.hypot(...b);
  return norm ? a.reduce((sum, v, i) => sum + v * b[i], 0) / norm : 0;
}
